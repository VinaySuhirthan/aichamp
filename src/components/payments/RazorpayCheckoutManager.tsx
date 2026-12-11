"use client";

import React, { useCallback, useEffect, useState } from "react";
import { site } from "@/content/content";

const PENDING_ORDER_KEY = "aibizchamp_pending_razorpay_order";

interface PendingOrderState {
  orderId: string;
  serviceSlug: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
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

type ModalStage =
  | "idle"
  | "form"
  | "processing"
  | "reconciling"
  | "paused"
  | "success";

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
  const [pendingOrder, setPendingOrder] = useState<PendingOrderState | null>(null);
  const [receipt, setReceipt] = useState<ReceiptInfo | null>(null);

  const reconcileOrder = useCallback(
    async (
      order: PendingOrderState,
      reason: "page_reload" | "checkout_dismissed" | "manual_check"
    ) => {
      setStage("reconciling");
      setErrorMsg(null);
      try {
        const res = await fetch("/api/razorpay/reconcile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order.orderId, reason }),
        });
        const data = await res.json();

        if (res.ok && data.verified && data.status === "paid") {
          localStorage.removeItem(PENDING_ORDER_KEY);
          setPendingOrder(null);
          setReceipt({
            orderId: data.orderId,
            paymentId: data.paymentId,
            paymentMethod: data.paymentMethod,
            serviceName: order.serviceName,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            recovered: true,
          });
          setStage("success");
          return true;
        }

        if (reason === "page_reload") {
          // Silently keep in storage if user hasn't paid yet on page reload
          setStage("idle");
          return false;
        }

        setPendingOrder(order);
        setStage("paused");
        return false;
      } catch {
        if (reason === "page_reload") {
          setStage("idle");
        } else {
          setPendingOrder(order);
          setStage("paused");
        }
        return false;
      }
    },
    []
  );

  // Auto-recover any interrupted payment on page load / refresh
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PENDING_ORDER_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as PendingOrderState;
      if (saved?.orderId) {
        setServiceSlug(saved.serviceSlug);
        setServiceName(saved.serviceName);
        setCustomerName(saved.customerName);
        setCustomerPhone(saved.customerPhone);
        reconcileOrder(saved, "page_reload");
      }
    } catch {
      localStorage.removeItem(PENDING_ORDER_KEY);
    }
  }, [reconcileOrder]);

  // Listen for global "open-razorpay-checkout" events
  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<OpenCheckoutDetail>;
      const slug = custom.detail?.serviceSlug || "ai-service";
      const name = custom.detail?.serviceName || "AI Biz Champ Service";
      setServiceSlug(slug);
      setServiceName(name);
      setErrorMsg(null);
      setReceipt(null);
      setStage("form");
    };
    window.addEventListener("open-razorpay-checkout", handler);
    return () => window.removeEventListener("open-razorpay-checkout", handler);
  }, []);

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

      const pending: PendingOrderState = {
        orderId: orderData.orderId,
        serviceSlug: orderData.serviceSlug,
        serviceName: orderData.serviceName,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(pending));
      setPendingOrder(pending);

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
            // Pro Max Ultra: Always reconcile with Razorpay if user exits in between!
            reconcileOrder(pending, "checkout_dismissed");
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
              localStorage.removeItem(PENDING_ORDER_KEY);
              setPendingOrder(null);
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
              // Fallback reconcile in case verify had a transient network issue
              await reconcileOrder(pending, "manual_check");
            }
          } catch {
            await reconcileOrder(pending, "manual_check");
          }
        },
      });

      rzp.on("payment.failed", () => {
        reconcileOrder(pending, "manual_check");
      });

      setStage("idle"); // Hide our overlay while Razorpay modal is active
      rzp.open();
    },
    [reconcileOrder]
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
      <div className="relative w-full max-w-md rounded-3xl border-2 border-[#FF5A00] bg-[#141414] p-6 sm:p-7 text-[#FFF4E5] shadow-[0_25px_70px_-15px_rgba(255,90,0,0.45)]">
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

        {/* Reconciling Stage */}
        {stage === "reconciling" && (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full border-4 border-[#FF5A00] border-t-transparent animate-spin mx-auto" />
            <h3 className="font-heading text-xl font-black text-[#FFF4E5]">
              Verifying Payment with Razorpay...
            </h3>
            <p className="text-xs text-[#F7E4C8] font-semibold">
              Checking transaction status &amp; securing your receipt in Supabase.
            </p>
          </div>
        )}

        {/* Paused / Dismissed Stage */}
        {stage === "paused" && pendingOrder && (
          <div className="space-y-4 pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#FF5A00]/80 bg-[#090909] text-[#FF8533] text-xs font-mono font-black uppercase">
              <span>Checkout Paused</span>
            </div>
            <h3 className="font-heading text-2xl font-black text-[#FFF4E5]">
              No Money Was Lost
            </h3>
            <p className="text-sm text-[#F7E4C8] font-semibold leading-relaxed">
              We checked Razorpay for order{" "}
              <span className="font-mono text-[#FFF4E5]">{pendingOrder.orderId}</span>. If
              you already paid via UPI/card and it hasn&apos;t synced yet, click{" "}
              <strong className="text-[#FFF4E5]">Check Payment Status</strong>, or start a
              fresh checkout.
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => reconcileOrder(pendingOrder, "manual_check")}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                Check Payment Status
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(PENDING_ORDER_KEY);
                  setPendingOrder(null);
                  setStage("form");
                }}
                className="w-full py-3 rounded-full bg-[#090909] border-2 border-[#FF5A00] text-[#FFF4E5] font-black text-xs uppercase tracking-wider cursor-pointer hover:bg-[#FF5A00] transition-colors"
              >
                Retry Payment (₹2)
              </button>
            </div>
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
      </div>
    </div>
  );
}
