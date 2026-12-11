"use client";

import React, { useCallback, useEffect, useState } from "react";
import { site } from "@/content/content";
import type { MoneyRecord } from "@/lib/supabase";

const PAYMENT_HISTORY_KEY = "aibizchamp_payment_history";

export interface LocalPaymentHistoryItem {
  orderId: string;
  paymentId?: string | null;
  paymentMethod?: string | null;
  serviceSlug: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  amountInr: number;
  status: string;
  verified: boolean;
  createdAt: string;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  retry?: {
    enabled?: boolean;
    max_count?: number;
  };
  modal?: {
    ondismiss?: () => void;
    confirm_close?: boolean;
  };
  handler: (response: RazorpayHandlerResponse) => void;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export interface OpenCheckoutDetail {
  serviceSlug: string;
  serviceName: string;
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function readLocalHistory(): LocalPaymentHistoryItem[] {
  try {
    const raw = localStorage.getItem(PAYMENT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function upsertLocalHistory(item: LocalPaymentHistoryItem): LocalPaymentHistoryItem[] {
  const existing = readLocalHistory();
  const filtered = existing.filter((x) => x.orderId !== item.orderId);
  const next = [item, ...filtered].slice(0, 20);
  try {
    localStorage.setItem(PAYMENT_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

type ModalStage = "idle" | "form" | "processing" | "reconciling" | "success" | "history";

interface ReceiptInfo {
  orderId: string;
  paymentId: string | null;
  paymentMethod: string | null;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  recovered?: boolean;
}

export default function RazorpayCheckoutManager() {
  const [stage, setStage] = useState<ModalStage>("idle");
  const [serviceSlug, setServiceSlug] = useState("ai-service");
  const [serviceName, setServiceName] = useState("AI Biz Champ Service");

  // Customer Name & Phone alone
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptInfo | null>(null);

  // Payment History & Status Check state
  const [historyItems, setHistoryItems] = useState<LocalPaymentHistoryItem[]>([]);
  const [lookupInput, setLookupInput] = useState("");
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Listen for global "open-razorpay-checkout" & "open-payment-history" events
  useEffect(() => {
    const onCheckout = (e: Event) => {
      const custom = e as CustomEvent<OpenCheckoutDetail>;
      const slug = custom.detail?.serviceSlug || "ai-service";
      const name = custom.detail?.serviceName || "AI Biz Champ Service";
      setServiceSlug(slug);
      setServiceName(name);
      setErrorMsg(null);
      setReceipt(null);
      setStage("form");
    };

    const onHistory = () => {
      setHistoryItems(readLocalHistory());
      setLookupError(null);
      setStage("history");
    };

    window.addEventListener("open-razorpay-checkout", onCheckout);
    window.addEventListener("open-payment-history", onHistory);
    return () => {
      window.removeEventListener("open-razorpay-checkout", onCheckout);
      window.removeEventListener("open-payment-history", onHistory);
    };
  }, []);

  const silentReconcileOnDismiss = useCallback(async (item: LocalPaymentHistoryItem) => {
    try {
      const res = await fetch("/api/razorpay/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: item.orderId, reason: "checkout_dismissed" }),
      });
      const data = await res.json();
      if (res.ok && data.verified && data.status === "paid") {
        const updated = upsertLocalHistory({
          ...item,
          paymentId: data.paymentId,
          paymentMethod: data.paymentMethod,
          status: "paid",
          verified: true,
        });
        setHistoryItems(updated);
        setReceipt({
          orderId: data.orderId,
          paymentId: data.paymentId,
          paymentMethod: data.paymentMethod,
          serviceName: item.serviceName,
          customerName: item.customerName,
          customerPhone: item.customerPhone,
          recovered: true,
        });
        setStage("success");
      }
    } catch {
      // Silent fail on dismiss; user can check status anytime in Payment History
    }
  }, []);

  const handleCheckSingleOrder = async (orderId: string) => {
    setCheckingOrderId(orderId);
    setLookupError(null);
    try {
      const res = await fetch("/api/razorpay/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, reason: "user_history_check" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || "Could not check payment status.");
        return;
      }

      const current = readLocalHistory();
      const existing = current.find((x) => x.orderId === orderId);
      const rec = data.record as MoneyRecord | null;
      const updatedItem: LocalPaymentHistoryItem = {
        orderId,
        paymentId: data.paymentId ?? rec?.razorpay_payment_id ?? existing?.paymentId ?? null,
        paymentMethod: data.paymentMethod ?? rec?.payment_method ?? existing?.paymentMethod ?? null,
        serviceSlug: rec?.service_slug ?? existing?.serviceSlug ?? "ai-service",
        serviceName: rec?.service_name ?? existing?.serviceName ?? "AI Biz Champ Service",
        customerName: rec?.customer_name ?? existing?.customerName ?? "Customer",
        customerPhone: rec?.customer_phone ?? existing?.customerPhone ?? "",
        amountInr: rec?.amount_inr ?? existing?.amountInr ?? 2,
        status: data.verified ? "paid" : data.status || rec?.status || "pending",
        verified: Boolean(data.verified),
        createdAt: rec?.created_at ?? existing?.createdAt ?? new Date().toISOString(),
      };
      setHistoryItems(upsertLocalHistory(updatedItem));
    } catch {
      setLookupError("Network error while checking Razorpay status.");
    } finally {
      setCheckingOrderId(null);
    }
  };

  const handleLookupByPhoneOrOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = lookupInput.trim();
    if (!val) return;

    setLookupLoading(true);
    setLookupError(null);
    try {
      const param = val.startsWith("order_")
        ? `orderId=${encodeURIComponent(val)}`
        : `phone=${encodeURIComponent(val)}`;
      const res = await fetch(`/api/razorpay/status?${param}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || "Lookup failed.");
        return;
      }

      const records = (data.records as MoneyRecord[]) || [];
      if (records.length === 0) {
        setLookupError("No payment records found for that phone number or order ID.");
        return;
      }

      let nextList = readLocalHistory();
      for (const rec of records) {
        nextList = upsertLocalHistory({
          orderId: rec.razorpay_order_id,
          paymentId: rec.razorpay_payment_id ?? null,
          paymentMethod: rec.payment_method ?? null,
          serviceSlug: rec.service_slug,
          serviceName: rec.service_name,
          customerName: rec.customer_name,
          customerPhone: rec.customer_phone,
          amountInr: Number(rec.amount_inr || 2),
          status: rec.status,
          verified: Boolean(rec.verified),
          createdAt: rec.created_at || new Date().toISOString(),
        });
      }
      setHistoryItems(nextList);
    } catch {
      setLookupError("Network error while fetching payment status.");
    } finally {
      setLookupLoading(false);
    }
  };

  const launchRazorpayWidget = useCallback(
    async (orderData: {
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
      customerName: string;
      customerPhone: string;
      serviceSlug: string;
      serviceName: string;
    }) => {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setErrorMsg("Unable to load Razorpay Checkout. Please check your internet connection.");
        setStage("form");
        return;
      }

      const historyEntry: LocalPaymentHistoryItem = {
        orderId: orderData.orderId,
        serviceSlug: orderData.serviceSlug,
        serviceName: orderData.serviceName,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        amountInr: 2,
        status: "created",
        verified: false,
        createdAt: new Date().toISOString(),
      };
      setHistoryItems(upsertLocalHistory(historyEntry));

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "AI Biz Champ",
        description: `${orderData.serviceName} (₹2 Booking)`,
        order_id: orderData.orderId,
        prefill: {
          name: orderData.customerName,
          contact: orderData.customerPhone,
        },
        notes: {
          customer_name: orderData.customerName,
          customer_phone: orderData.customerPhone,
          service_slug: orderData.serviceSlug,
        },
        theme: {
          color: "#FF5A00",
        },
        retry: {
          enabled: true,
          max_count: 4,
        },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            // Silently check in background; zero annoying popup on cancel
            silentReconcileOnDismiss(historyEntry);
          },
        },
        handler: async (response) => {
          setStage("reconciling");
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();

            if (verifyRes.ok && verifyData.verified) {
              setHistoryItems(
                upsertLocalHistory({
                  ...historyEntry,
                  paymentId: verifyData.paymentId,
                  paymentMethod: verifyData.paymentMethod,
                  status: "paid",
                  verified: true,
                })
              );
              setReceipt({
                orderId: verifyData.orderId,
                paymentId: verifyData.paymentId,
                paymentMethod: verifyData.paymentMethod,
                serviceName: orderData.serviceName,
                customerName: orderData.customerName,
                customerPhone: orderData.customerPhone,
                recovered: false,
              });
              setStage("success");
            } else {
              await silentReconcileOnDismiss(historyEntry);
              setStage("idle");
            }
          } catch {
            await silentReconcileOnDismiss(historyEntry);
            setStage("idle");
          }
        },
      });

      rzp.on("payment.failed", () => {
        upsertLocalHistory({ ...historyEntry, status: "attempted" });
      });

      setStage("idle");
      rzp.open();
    },
    [silentReconcileOnDismiss]
  );

  const handleStartPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    const digits = cleanPhone.replace(/\D/g, "");

    if (cleanName.length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setErrorMsg("Please enter a valid 10-digit phone number.");
      return;
    }

    setStage("processing");
    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: cleanName,
          customerPhone: cleanPhone,
          serviceSlug,
          serviceName,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not create Razorpay order.");
        setStage("form");
        return;
      }

      await launchRazorpayWidget(data);
    } catch {
      setErrorMsg("Network error while initializing payment. Please try again.");
      setStage("form");
    }
  };

  const closeModal = () => {
    setStage("idle");
    setErrorMsg(null);
  };

  if (stage === "idle") return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Razorpay Service Checkout"
    >
      <div
        className={`relative w-full ${
          stage === "history" ? "max-w-2xl" : "max-w-md"
        } max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-[#FF5A00] bg-[#141414] p-6 sm:p-7 text-[#FFF4E5] shadow-[0_25px_70px_-15px_rgba(255,90,0,0.45)]`}
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close payment modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#090909] border-2 border-[#FF5A00] text-[#FFF4E5] hover:bg-[#FF5A00] flex items-center justify-center font-black text-sm cursor-pointer transition-colors"
        >
          ✕
        </button>

        {/* Form Stage: Name & Phone Alone + Fixed ₹2 */}
        {(stage === "form" || stage === "processing") && (
          <>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#FF5A00]/80 bg-[#090909] text-[#FF8533] text-xs font-mono font-black uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
              <span>Secure Razorpay Checkout</span>
            </div>

            <h2 className="font-heading text-2xl font-black text-[#FFF4E5] mb-1 pr-8">
              {serviceName}
            </h2>
            <p className="text-xs sm:text-sm text-[#F7E4C8] font-semibold mb-4">
              Enter your name and phone number to proceed to instant ₹2 payment.
            </p>

            <div className="mb-5 p-3.5 rounded-2xl bg-[#090909] border-2 border-[#FF5A00]/70 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#F7E4C8] block">
                  Fixed Service Fee
                </span>
                <span className="text-xs font-bold text-[#FF8533]">
                  All Services · Intro Offer
                </span>
              </div>
              <span className="font-heading text-2xl font-black text-[#FFF4E5]">
                ₹2
              </span>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl border border-red-500/80 bg-red-950/50 text-red-200 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleStartPayment} className="space-y-4">
              <div>
                <label
                  htmlFor="rzp-customer-name"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-[#F7E4C8] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="rzp-customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  disabled={stage === "processing"}
                  className="w-full px-4 py-3 rounded-xl bg-[#090909] border-2 border-[#FF5A00]/60 focus:border-[#FF5A00] outline-none text-[#FFF4E5] text-sm font-semibold placeholder:text-[#F7E4C8]/40"
                />
              </div>

              <div>
                <label
                  htmlFor="rzp-customer-phone"
                  className="block text-xs font-mono font-bold uppercase tracking-wider text-[#F7E4C8] mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="rzp-customer-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  disabled={stage === "processing"}
                  className="w-full px-4 py-3 rounded-xl bg-[#090909] border-2 border-[#FF5A00]/60 focus:border-[#FF5A00] outline-none text-[#FFF4E5] text-sm font-semibold placeholder:text-[#F7E4C8]/40"
                />
              </div>

              <button
                type="submit"
                disabled={stage === "processing"}
                className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-sm uppercase tracking-wider hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
              >
                {stage === "processing" ? "Initializing Secure Order..." : "Pay ₹2 Now →"}
              </button>
            </form>
          </>
        )}

        {/* Reconciling Stage (only right after Razorpay handler fires) */}
        {stage === "reconciling" && (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full border-4 border-[#FF5A00] border-t-transparent animate-spin mx-auto" />
            <h3 className="font-heading text-xl font-black text-[#FFF4E5]">
              Confirming Your Payment...
            </h3>
            <p className="text-xs text-[#F7E4C8] font-semibold">
              Recording your verified ₹2 receipt in Supabase.
            </p>
          </div>
        )}

        {/* Success Stage */}
        {stage === "success" && receipt && (
          <div className="space-y-4 pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/80 bg-emerald-950/50 text-emerald-300 text-xs font-mono font-black uppercase">
              <span>✓ {receipt.recovered ? "Recovered & Verified" : "Payment Verified"}</span>
            </div>

            <h3 className="font-heading text-2xl font-black text-[#FFF4E5]">
              ₹2 Payment Confirmed!
            </h3>
            <p className="text-sm text-[#F7E4C8] font-semibold">
              Thank you, <strong className="text-[#FFF4E5]">{receipt.customerName}</strong>.
              Your booking for <strong className="text-[#FFF4E5]">{receipt.serviceName}</strong> is
              recorded safely.
            </p>

            <div className="rounded-2xl bg-[#090909] border border-[#FF5A00]/60 p-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-[#F7E4C8]/80">Phone:</span>
                <span className="text-[#FFF4E5] font-bold">{receipt.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F7E4C8]/80">Order ID:</span>
                <span className="text-[#FFF4E5] font-bold">{receipt.orderId}</span>
              </div>
              {receipt.paymentId && (
                <div className="flex justify-between">
                  <span className="text-[#F7E4C8]/80">Payment ID:</span>
                  <span className="text-[#FFF4E5] font-bold">{receipt.paymentId}</span>
                </div>
              )}
              {receipt.paymentMethod && (
                <div className="flex justify-between">
                  <span className="text-[#F7E4C8]/80">Method:</span>
                  <span className="text-[#FF8533] font-bold uppercase">
                    {receipt.paymentMethod}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <a
                href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
                  `Hi AI Biz Champ! I just paid ₹2 for ${receipt.serviceName}. Name: ${receipt.customerName}, Phone: ${receipt.customerPhone}, Order ID: ${receipt.orderId}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-xs uppercase tracking-wider text-center no-underline"
              >
                Send on WhatsApp
              </a>
              <button
                type="button"
                onClick={closeModal}
                className="py-3 px-5 rounded-full bg-[#090909] border-2 border-[#FF5A00] text-[#FFF4E5] font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Payment History & Status Check Stage */}
        {stage === "history" && (
          <div className="space-y-4 pt-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#FF5A00]/80 bg-[#090909] text-[#FF8533] text-xs font-mono font-black uppercase">
              <span>Payment History &amp; Status</span>
            </div>

            <h2 className="font-heading text-2xl font-black text-[#FFF4E5] pr-8">
              Check Your Payment Status
            </h2>
            <p className="text-xs sm:text-sm text-[#F7E4C8] font-semibold">
              View your recent bookings or search by Phone Number / Razorpay Order ID to verify status live.
            </p>

            <form onSubmit={handleLookupByPhoneOrOrder} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Phone Number or order_..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#090909] border-2 border-[#FF5A00]/60 focus:border-[#FF5A00] outline-none text-[#FFF4E5] text-sm font-semibold placeholder:text-[#F7E4C8]/40"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border border-[#FFF4E5]/80 font-black text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {lookupLoading ? "Checking..." : "Check Status"}
              </button>
            </form>

            {lookupError && (
              <div className="p-3 rounded-xl border border-red-500/70 bg-red-950/50 text-red-200 text-xs font-bold">
                {lookupError}
              </div>
            )}

            {historyItems.length === 0 ? (
              <div className="rounded-2xl bg-[#090909] border border-[#FF5A00]/40 p-6 text-center text-xs sm:text-sm text-[#F7E4C8] font-semibold">
                No recent payments saved on this browser yet. Enter your phone number above to check past payments.
              </div>
            ) : (
              <div className="space-y-3">
                {historyItems.map((item) => (
                  <div
                    key={item.orderId}
                    className="rounded-2xl bg-[#090909] border border-[#FF5A00]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 text-xs font-mono">
                      <div className="font-sans text-sm font-black text-[#FFF4E5]">
                        {item.serviceName} · ₹{item.amountInr}
                      </div>
                      <div className="text-[#F7E4C8]">
                        {item.customerName} ({item.customerPhone})
                      </div>
                      <div className="text-[#F7E4C8]/75">Order: {item.orderId}</div>
                      {item.paymentId && (
                        <div className="text-[#FF8533]">Pay: {item.paymentId}</div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${
                          item.verified
                            ? "bg-emerald-950/60 border-emerald-500 text-emerald-300"
                            : "bg-[#FF5A00]/15 border-[#FF5A00]/60 text-[#FFF4E5]"
                        }`}
                      >
                        {item.verified ? `✓ ${item.status}` : item.status}
                      </span>

                      {!item.verified && (
                        <button
                          type="button"
                          onClick={() => handleCheckSingleOrder(item.orderId)}
                          disabled={checkingOrderId === item.orderId}
                          className="px-3 py-1 rounded-full bg-[#141414] border border-[#FF5A00] text-[#FF8533] hover:bg-[#FF5A00] hover:text-[#FFF4E5] text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                        >
                          {checkingOrderId === item.orderId ? "Syncing..." : "Check Status"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
