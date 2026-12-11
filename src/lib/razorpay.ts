import crypto from "node:crypto";
import { getSupabaseServerClient, type MoneyRecord } from "@/lib/supabase";

export const FIXED_SERVICE_PRICE_INR = 2;
export const FIXED_SERVICE_PRICE_PAISE = 200; // ₹2.00 = 200 paise
export const FIXED_CURRENCY = "INR";

const RAZORPAY_API_BASE = "https://api.razorpay.com/v1";

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string | null;
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = (
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    ""
  ).trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim() || null;

  if (
    !keyId ||
    !keySecret ||
    keyId.includes("your_razorpay") ||
    keySecret.includes("your_razorpay")
  ) {
    throw new Error(
      "Razorpay API keys are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local."
    );
  }

  return {
    keyId,
    keySecret,
    webhookSecret:
      webhookSecret && !webhookSecret.includes("your_razorpay")
        ? webhookSecret
        : null,
  };
}

export async function razorpayRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST";
    body?: Record<string, unknown>;
    config?: RazorpayConfig;
  } = {}
): Promise<T> {
  const config = options.config ?? getRazorpayConfig();
  const auth = Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64");

  const res = await fetch(`${RAZORPAY_API_BASE}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: { description?: string; reason?: string; code?: string };
  };

  if (!res.ok) {
    const desc =
      data?.error?.description ||
      data?.error?.reason ||
      `Razorpay API error (${res.status})`;
    throw new Error(desc);
  }

  return data;
}

function timingSafeEqualHex(expectedHex: string, actualHex: string): boolean {
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const actualBuf = Buffer.from(actualHex, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyCheckoutSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const payload = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(payload)
    .digest("hex");
  return timingSafeEqualHex(expected, signature.trim());
}

export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string
): boolean {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return timingSafeEqualHex(expected, signature.trim());
}

export function extractRequestMeta(req: Request): {
  ipAddress: string | null;
  userAgent: string | null;
} {
  const forwarded = req.headers.get("x-forwarded-for");
  const ipAddress = forwarded
    ? forwarded.split(",")[0].trim()
    : req.headers.get("x-real-ip") || null;
  const userAgent = req.headers.get("user-agent") || null;
  return { ipAddress, userAgent };
}

export async function logPaymentSecurityEvent(params: {
  moneyRecordId?: string | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  eventType: string;
  verificationSource: string;
  signatureValid?: boolean | null;
  amountVerifiedPaise?: number | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  idempotencyKey?: string | null;
  riskFlag?: boolean;
  details?: Record<string, unknown>;
}) {
  try {
    const supabase = getSupabaseServerClient();
    const { error } = await supabase.from("payment_security_logs").insert({
      money_record_id: params.moneyRecordId ?? null,
      razorpay_order_id: params.razorpayOrderId ?? null,
      razorpay_payment_id: params.razorpayPaymentId ?? null,
      event_type: params.eventType,
      verification_source: params.verificationSource,
      signature_valid: params.signatureValid ?? null,
      amount_verified_paise: params.amountVerifiedPaise ?? null,
      ip_address: params.ipAddress ?? null,
      user_agent: params.userAgent ?? null,
      idempotency_key: params.idempotencyKey ?? null,
      risk_flag: params.riskFlag ?? false,
      details: params.details ?? {},
    });

    if (error) {
      console.error("[PaymentSecurityLog] Insert error:", error.message);
    }
  } catch (err) {
    console.error("[PaymentSecurityLog] Unexpected error:", err);
  }
}

export interface RazorpayPaymentEntity {
  id: string;
  entity: "payment";
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  order_id: string;
  method?: string;
  captured?: boolean;
  email?: string;
  contact?: string;
  error_code?: string | null;
  error_description?: string | null;
  created_at?: number;
}

export interface ReconcileResult {
  status: "paid" | "pending" | "failed";
  verified: boolean;
  recovered: boolean;
  orderId: string;
  paymentId: string | null;
  paymentMethod: string | null;
  record: MoneyRecord | null;
  message: string;
}

/**
 * Queries Razorpay directly for an order's payments, auto-captures any
 * authorized-but-uncaptured payment, validates the ₹2 (200 paise) amount,
 * and updates Supabase money_records + payment_security_logs idempotently.
 */
export async function reconcileOrderWithRazorpay(
  orderId: string,
  meta: {
    source: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    reason?: string;
  }
): Promise<ReconcileResult> {
  const supabase = getSupabaseServerClient();
  const config = getRazorpayConfig();

  const { data: existingRecord } = await supabase
    .from("money_records")
    .select("*")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();

  const record = (existingRecord as MoneyRecord | null) ?? null;

  if (record?.verified && record.status === "paid") {
    return {
      status: "paid",
      verified: true,
      recovered: false,
      orderId,
      paymentId: record.razorpay_payment_id ?? null,
      paymentMethod: record.payment_method ?? null,
      record,
      message: "Payment already verified and recorded.",
    };
  }

  const paymentsRes = await razorpayRequest<{ items?: RazorpayPaymentEntity[] }>(
    `/orders/${encodeURIComponent(orderId)}/payments`,
    { method: "GET", config }
  );

  const items = paymentsRes.items ?? [];

  // Prefer captured payment first, then authorized payment (which we auto-capture)
  let winningPayment =
    items.find((p) => p.status === "captured") ||
    items.find((p) => p.status === "authorized");

  if (winningPayment) {
    if (
      winningPayment.amount !== FIXED_SERVICE_PRICE_PAISE ||
      winningPayment.currency !== FIXED_CURRENCY
    ) {
      await logPaymentSecurityEvent({
        moneyRecordId: record?.id,
        razorpayOrderId: orderId,
        razorpayPaymentId: winningPayment.id,
        eventType: "amount_mismatch",
        verificationSource: meta.source,
        signatureValid: null,
        amountVerifiedPaise: winningPayment.amount,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        riskFlag: true,
        details: {
          expected_paise: FIXED_SERVICE_PRICE_PAISE,
          actual_paise: winningPayment.amount,
          currency: winningPayment.currency,
        },
      });
      throw new Error("Payment amount mismatch detected.");
    }

    // Auto-capture if payment is authorized (prevents funds from expiring uncaptured)
    if (winningPayment.status === "authorized") {
      winningPayment = await razorpayRequest<RazorpayPaymentEntity>(
        `/payments/${encodeURIComponent(winningPayment.id)}/capture`,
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
    const { data: updated } = await supabase
      .from("money_records")
      .update({
        razorpay_payment_id: winningPayment.id,
        payment_method: winningPayment.method ?? null,
        status: "paid",
        verified: true,
        paid_at: paidAt,
      })
      .eq("razorpay_order_id", orderId)
      .select("*")
      .maybeSingle();

    await logPaymentSecurityEvent({
      moneyRecordId: (updated as MoneyRecord | null)?.id ?? record?.id,
      razorpayOrderId: orderId,
      razorpayPaymentId: winningPayment.id,
      eventType: "reconcile_recovered",
      verificationSource: meta.source,
      signatureValid: true,
      amountVerifiedPaise: winningPayment.amount,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      riskFlag: false,
      details: {
        payment_status: winningPayment.status,
        payment_method: winningPayment.method ?? null,
        reason: meta.reason ?? "auto_reconcile",
      },
    });

    return {
      status: "paid",
      verified: true,
      recovered: true,
      orderId,
      paymentId: winningPayment.id,
      paymentMethod: winningPayment.method ?? null,
      record: (updated as MoneyRecord | null) ?? record,
      message: "Payment confirmed via Razorpay reconciliation.",
    };
  }

  // Check if there was a failed attempt or if user simply exited before paying
  const failedPayment = items.find((p) => p.status === "failed");

  if (failedPayment) {
    await supabase
      .from("money_records")
      .update({
        razorpay_payment_id: failedPayment.id,
        payment_method: failedPayment.method ?? null,
        status: "attempted",
      })
      .eq("razorpay_order_id", orderId)
      .eq("verified", false);
  }

  await logPaymentSecurityEvent({
    moneyRecordId: record?.id,
    razorpayOrderId: orderId,
    razorpayPaymentId: failedPayment?.id ?? null,
    eventType: meta.reason === "checkout_dismissed" ? "checkout_dismissed" : "reconcile_pending",
    verificationSource: meta.source,
    signatureValid: null,
    amountVerifiedPaise: null,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
    riskFlag: false,
    details: {
      attempts_count: items.length,
      last_error: failedPayment?.error_description ?? null,
      reason: meta.reason ?? "user_exited_or_pending",
    },
  });

  return {
    status: failedPayment ? "failed" : "pending",
    verified: false,
    recovered: false,
    orderId,
    paymentId: failedPayment?.id ?? null,
    paymentMethod: failedPayment?.method ?? null,
    record,
    message: failedPayment
      ? failedPayment.error_description || "Payment attempt was not completed."
      : "Order is still awaiting payment.",
  };
}
