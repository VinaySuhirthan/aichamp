import { NextResponse } from "next/server";
import { getSupabaseServerClient, type MoneyRecord } from "@/lib/supabase";
import { extractRequestMeta, reconcileOrderWithRazorpay } from "@/lib/razorpay";

export async function GET(req: Request) {
  const { ipAddress, userAgent } = extractRequestMeta(req);
  const { searchParams } = new URL(req.url);
  const phone = (searchParams.get("phone") || "").replace(/[^\d+]/g, "").trim();
  const orderId = (searchParams.get("orderId") || "").trim();

  if (!phone && !orderId) {
    return NextResponse.json(
      { error: "Provide a phone number or orderId to check payment status." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServerClient();
    let query = supabase
      .from("money_records")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(15);

    if (orderId) {
      query = query.eq("razorpay_order_id", orderId);
    } else if (phone) {
      const digits = phone.replace(/\D/g, "");
      query = query.ilike("customer_phone", `%${digits.slice(-10)}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    const records = (data as MoneyRecord[]) || [];

    // Reconcile up to 5 recent unverified records with Razorpay live
    const refreshed: MoneyRecord[] = [];
    let reconciledCount = 0;
    for (const rec of records) {
      if (!rec.verified && rec.status !== "paid" && reconciledCount < 5) {
        reconciledCount++;
        try {
          const res = await reconcileOrderWithRazorpay(rec.razorpay_order_id, {
            source: "status_check_api",
            ipAddress,
            userAgent,
            reason: "user_payment_history_check",
          });
          refreshed.push(res.record ?? rec);
          continue;
        } catch {
          // Keep existing record if Razorpay check fails
        }
      }
      refreshed.push(rec);
    }

    return NextResponse.json({ records: refreshed });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch payment status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
