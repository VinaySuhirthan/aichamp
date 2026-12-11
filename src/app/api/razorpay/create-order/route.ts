import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSupabaseServerClient, type MoneyRecord } from "@/lib/supabase";
import {
  FIXED_CURRENCY,
  FIXED_SERVICE_PRICE_INR,
  FIXED_SERVICE_PRICE_PAISE,
  extractRequestMeta,
  getRazorpayConfig,
  logPaymentSecurityEvent,
  razorpayRequest,
} from "@/lib/razorpay";
import { allServices } from "@/data/services";

interface CreateOrderBody {
  customerName?: string;
  customerPhone?: string;
  serviceSlug?: string;
  serviceName?: string;
}

interface RazorpayOrderResponse {
  id: string;
  entity: "order";
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
}

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, "").trim();
}

export async function POST(req: Request) {
  const { ipAddress, userAgent } = extractRequestMeta(req);

  try {
    const body = (await req.json()) as CreateOrderBody;
    const customerName = (body.customerName || "").trim();
    const rawPhone = (body.customerPhone || "").trim();
    const normalizedPhone = normalizePhone(rawPhone);
    const digitsOnly = normalizedPhone.replace(/\D/g, "");

    if (customerName.length < 2 || customerName.length > 120) {
      return NextResponse.json(
        { error: "Please enter a valid full name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const serviceSlug = (body.serviceSlug || "ai-service").trim();
    const matchedService = allServices.find((s) => s.slug === serviceSlug);
    const serviceName =
      matchedService?.name || (body.serviceName || "AI Biz Champ Service").trim();

    const config = getRazorpayConfig();
    const receipt = `aibc_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

    const order = await razorpayRequest<RazorpayOrderResponse>("/orders", {
      method: "POST",
      config,
      body: {
        amount: FIXED_SERVICE_PRICE_PAISE,
        currency: FIXED_CURRENCY,
        receipt,
        notes: {
          customer_name: customerName,
          customer_phone: normalizedPhone,
          service_slug: serviceSlug,
          service_name: serviceName,
          fixed_price_inr: String(FIXED_SERVICE_PRICE_INR),
        },
      },
    });

    const supabase = getSupabaseServerClient();
    const { data: inserted, error: dbError } = await supabase
      .from("money_records")
      .insert({
        customer_name: customerName,
        customer_phone: normalizedPhone,
        service_slug: serviceSlug,
        service_name: serviceName,
        amount_inr: FIXED_SERVICE_PRICE_INR,
        amount_paise: FIXED_SERVICE_PRICE_PAISE,
        currency: FIXED_CURRENCY,
        razorpay_order_id: order.id,
        receipt,
        status: "created",
        verified: false,
        notes: {
          ip_address: ipAddress,
          created_via: "website_checkout",
        },
      })
      .select("*")
      .single();

    if (dbError) {
      console.error("[Razorpay CreateOrder] Supabase insert error:", dbError.message);
      return NextResponse.json(
        {
          error:
            "Order created with Razorpay, but failed to record in Supabase. Please ensure the money_records table is created.",
          details: dbError.message,
        },
        { status: 500 }
      );
    }

    const moneyRecord = inserted as MoneyRecord;

    await logPaymentSecurityEvent({
      moneyRecordId: moneyRecord.id,
      razorpayOrderId: order.id,
      eventType: "order_created",
      verificationSource: "create_order_api",
      signatureValid: null,
      amountVerifiedPaise: FIXED_SERVICE_PRICE_PAISE,
      ipAddress,
      userAgent,
      idempotencyKey: receipt,
      riskFlag: false,
      details: {
        customer_name: customerName,
        customer_phone: normalizedPhone,
        service_slug: serviceSlug,
        service_name: serviceName,
        amount_inr: FIXED_SERVICE_PRICE_INR,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: FIXED_SERVICE_PRICE_PAISE,
      amountInr: FIXED_SERVICE_PRICE_INR,
      currency: FIXED_CURRENCY,
      keyId: config.keyId,
      receipt,
      customerName,
      customerPhone: normalizedPhone,
      serviceSlug,
      serviceName,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to initialize payment order.";
    console.error("[Razorpay CreateOrder] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
