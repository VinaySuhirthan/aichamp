import { NextResponse } from "next/server";
import { getSupabaseServerClient, type MoneyRecord } from "@/lib/supabase";
import {
  FIXED_CURRENCY,
  FIXED_SERVICE_PRICE_PAISE,
  extractRequestMeta,
  getRazorpayConfig,
  logPaymentSecurityEvent,
  razorpayRequest,
  verifyWebhookSignature,
  type RazorpayPaymentEntity,
} from "@/lib/razorpay";

interface WebhookPayload {
  event?: string;
  payload?: {
    payment?: { entity?: RazorpayPaymentEntity };
    order?: { entity?: { id?: string; status?: string } };
  };
}

export async function POST(req: Request) {
  const { ipAddress, userAgent } = extractRequestMeta(req);

  try {
    const rawBody = await req.text();
    const signature = (req.headers.get("x-razorpay-signature") || "").trim();
    const config = getRazorpayConfig();

    if (!config.webhookSecret) {
      await logPaymentSecurityEvent({
        eventType: "webhook_secret_missing",
        verificationSource: "razorpay_webhook",
        signatureValid: false,
        ipAddress,
        userAgent,
        riskFlag: true,
        details: { message: "RAZORPAY_WEBHOOK_SECRET is not configured in .env" },
      });
      return NextResponse.json(
        { error: "Webhook secret not configured." },
        { status: 500 }
      );
    }

    const signatureValid = verifyWebhookSignature(
      rawBody,
      signature,
      config.webhookSecret
    );

    if (!signatureValid) {
      await logPaymentSecurityEvent({
        eventType: "webhook_signature_mismatch",
        verificationSource: "razorpay_webhook",
        signatureValid: false,
        ipAddress,
        userAgent,
        riskFlag: true,
        details: { reason: "Invalid x-razorpay-signature header" },
      });
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const parsed = JSON.parse(rawBody) as WebhookPayload;
    const event = parsed.event || "unknown";
    const paymentEntity = parsed.payload?.payment?.entity;
    const orderId =
      paymentEntity?.order_id || parsed.payload?.order?.entity?.id || null;
    const paymentId = paymentEntity?.id || null;

    const supabase = getSupabaseServerClient();
    const { data: existing } = orderId
      ? await supabase
          .from("money_records")
          .select("*")
          .eq("razorpay_order_id", orderId)
          .maybeSingle()
      : { data: null };

    const record = (existing as MoneyRecord | null) ?? null;

    if (
      event === "payment.captured" ||
      event === "payment.authorized" ||
      event === "order.paid"
    ) {
      if (paymentEntity) {
        if (
          paymentEntity.amount !== FIXED_SERVICE_PRICE_PAISE ||
          paymentEntity.currency !== FIXED_CURRENCY
        ) {
          await logPaymentSecurityEvent({
            moneyRecordId: record?.id,
            razorpayOrderId: orderId,
            razorpayPaymentId: paymentId,
            eventType: "amount_mismatch",
            verificationSource: "razorpay_webhook",
            signatureValid: true,
            amountVerifiedPaise: paymentEntity.amount,
            ipAddress,
            userAgent,
            riskFlag: true,
            details: { event, expected_paise: FIXED_SERVICE_PRICE_PAISE },
          });
          return NextResponse.json({ received: true, warning: "amount_mismatch" });
        }

        // Auto-capture if webhook delivered payment.authorized
        if (event === "payment.authorized" && paymentEntity.status === "authorized") {
          await razorpayRequest(`/payments/${encodeURIComponent(paymentEntity.id)}/capture`, {
            method: "POST",
            body: {
              amount: FIXED_SERVICE_PRICE_PAISE,
              currency: FIXED_CURRENCY,
            },
            config,
          });
        }
      }

      if (orderId) {
        await supabase
          .from("money_records")
          .update({
            razorpay_payment_id: paymentId ?? record?.razorpay_payment_id ?? null,
            payment_method: paymentEntity?.method ?? record?.payment_method ?? null,
            status: "paid",
            verified: true,
            paid_at: record?.paid_at ?? new Date().toISOString(),
          })
          .eq("razorpay_order_id", orderId);
      }

      await logPaymentSecurityEvent({
        moneyRecordId: record?.id,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        eventType: "webhook_captured",
        verificationSource: "razorpay_webhook",
        signatureValid: true,
        amountVerifiedPaise: paymentEntity?.amount ?? FIXED_SERVICE_PRICE_PAISE,
        ipAddress,
        userAgent,
        riskFlag: false,
        details: {
          webhook_event: event,
          payment_method: paymentEntity?.method ?? null,
        },
      });
    } else if (event === "payment.failed") {
      if (orderId && !record?.verified) {
        await supabase
          .from("money_records")
          .update({
            razorpay_payment_id: paymentId,
            payment_method: paymentEntity?.method ?? null,
            status: "attempted",
          })
          .eq("razorpay_order_id", orderId)
          .eq("verified", false);
      }

      await logPaymentSecurityEvent({
        moneyRecordId: record?.id,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        eventType: "webhook_payment_failed",
        verificationSource: "razorpay_webhook",
        signatureValid: true,
        ipAddress,
        userAgent,
        riskFlag: false,
        details: {
          webhook_event: event,
          error_code: paymentEntity?.error_code ?? null,
          error_description: paymentEntity?.error_description ?? null,
        },
      });
    } else {
      await logPaymentSecurityEvent({
        moneyRecordId: record?.id,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        eventType: `webhook_${event}`,
        verificationSource: "razorpay_webhook",
        signatureValid: true,
        ipAddress,
        userAgent,
        riskFlag: false,
        details: { webhook_event: event },
      });
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Webhook error";
    console.error("[Razorpay Webhook] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
