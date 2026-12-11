import { NextResponse } from "next/server";
import { getSupabaseServerClient, type MoneyRecord } from "@/lib/supabase";
import {
  FIXED_CURRENCY,
  FIXED_SERVICE_PRICE_PAISE,
  extractRequestMeta,
  getRazorpayConfig,
  logPaymentSecurityEvent,
  razorpayRequest,
  verifyCheckoutSignature,
  type RazorpayPaymentEntity,
} from "@/lib/razorpay";

interface VerifyBody {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

export async function POST(req: Request) {
  const { ipAddress, userAgent } = extractRequestMeta(req);

  try {
    const body = (await req.json()) as VerifyBody;
    const orderId = (body.razorpay_order_id || "").trim();
    const paymentId = (body.razorpay_payment_id || "").trim();
    const signature = (body.razorpay_signature || "").trim();

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment verification parameters." },
        { status: 400 }
      );
    }

    const config = getRazorpayConfig();
    const supabase = getSupabaseServerClient();

    const { data: existingRecord } = await supabase
      .from("money_records")
      .select("*")
      .eq("razorpay_order_id", orderId)
      .maybeSingle();

    const record = (existingRecord as MoneyRecord | null) ?? null;

    // 1. Cryptographic HMAC-SHA256 signature verification
    const signatureValid = verifyCheckoutSignature(
      orderId,
      paymentId,
      signature,
      config.keySecret
    );

    if (!signatureValid) {
      await logPaymentSecurityEvent({
        moneyRecordId: record?.id,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        eventType: "signature_mismatch",
        verificationSource: "client_callback",
        signatureValid: false,
        ipAddress,
        userAgent,
        riskFlag: true,
        details: {
          reason: "HMAC-SHA256 checkout signature verification failed",
        },
      });

      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // 2. Fetch payment directly from Razorpay API to double-verify status & amount
    let payment = await razorpayRequest<RazorpayPaymentEntity>(
      `/payments/${encodeURIComponent(paymentId)}`,
      { method: "GET", config }
    );

    if (
      payment.amount !== FIXED_SERVICE_PRICE_PAISE ||
      payment.currency !== FIXED_CURRENCY
    ) {
      await logPaymentSecurityEvent({
        moneyRecordId: record?.id,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        eventType: "amount_mismatch",
        verificationSource: "client_callback",
        signatureValid: true,
        amountVerifiedPaise: payment.amount,
        ipAddress,
        userAgent,
        riskFlag: true,
        details: {
          expected_paise: FIXED_SERVICE_PRICE_PAISE,
          actual_paise: payment.amount,
          currency: payment.currency,
        },
      });

      return NextResponse.json(
        { error: "Payment amount verification mismatch." },
        { status: 400 }
      );
    }

    // Auto-capture if payment is authorized
    if (payment.status === "authorized") {
      payment = await razorpayRequest<RazorpayPaymentEntity>(
        `/payments/${encodeURIComponent(paymentId)}/capture`,
        {
          method: "POST",
          body: {
            amount: FIXED_SERVICE_PRICE_PAISE,
            currency: FIXED_CURRENCY,
          },
          config,
        }
      );
    }

    const paidAt = new Date().toISOString();
    const { data: updatedRecord, error: updateError } = await supabase
      .from("money_records")
      .update({
        razorpay_payment_id: payment.id,
        payment_method: payment.method ?? null,
        status: "paid",
        verified: true,
        paid_at: paidAt,
      })
      .eq("razorpay_order_id", orderId)
      .select("*")
      .maybeSingle();

    if (updateError) {
      console.error("[Razorpay Verify] Supabase update error:", updateError.message);
    }

    await logPaymentSecurityEvent({
      moneyRecordId: (updatedRecord as MoneyRecord | null)?.id ?? record?.id,
      razorpayOrderId: orderId,
      razorpayPaymentId: payment.id,
      eventType: "client_verify_success",
      verificationSource: "client_callback",
      signatureValid: true,
      amountVerifiedPaise: payment.amount,
      ipAddress,
      userAgent,
      riskFlag: false,
      details: {
        payment_status: payment.status,
        payment_method: payment.method ?? null,
      },
    });

    return NextResponse.json({
      verified: true,
      status: "paid",
      orderId,
      paymentId: payment.id,
      paymentMethod: payment.method ?? null,
      record: (updatedRecord as MoneyRecord | null) ?? record,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed.";
    console.error("[Razorpay Verify] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
