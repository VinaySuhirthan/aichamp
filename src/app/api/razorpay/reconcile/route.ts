import { NextResponse } from "next/server";
import {
  extractRequestMeta,
  reconcileOrderWithRazorpay,
} from "@/lib/razorpay";

interface ReconcileBody {
  orderId?: string;
  orderIds?: string[];
  reason?: string;
}

export async function POST(req: Request) {
  const { ipAddress, userAgent } = extractRequestMeta(req);

  try {
    const body = (await req.json()) as ReconcileBody;
    const reason = (body.reason || "auto_reconcile").trim();

    if (Array.isArray(body.orderIds) && body.orderIds.length > 0) {
      const results = [];
      for (const id of body.orderIds.slice(0, 25)) {
        const cleanId = String(id || "").trim();
        if (!cleanId) continue;
        try {
          const res = await reconcileOrderWithRazorpay(cleanId, {
            source: "reconcile_api",
            ipAddress,
            userAgent,
            reason,
          });
          results.push(res);
        } catch (err: unknown) {
          results.push({
            status: "failed" as const,
            verified: false,
            recovered: false,
            orderId: cleanId,
            paymentId: null,
            paymentMethod: null,
            record: null,
            message: err instanceof Error ? err.message : "Reconcile error",
          });
        }
      }
      return NextResponse.json({ results });
    }

    const orderId = (body.orderId || "").trim();
    if (!orderId) {
      return NextResponse.json(
        { error: "orderId is required for reconciliation." },
        { status: 400 }
      );
    }

    const result = await reconcileOrderWithRazorpay(orderId, {
      source: "reconcile_api",
      ipAddress,
      userAgent,
      reason,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to reconcile payment.";
    console.error("[Razorpay Reconcile] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
