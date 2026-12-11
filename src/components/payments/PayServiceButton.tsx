"use client";

import React from "react";
import type { OpenCheckoutDetail } from "./RazorpayCheckoutManager";

export function openRazorpayCheckout(detail: OpenCheckoutDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<OpenCheckoutDetail>("open-razorpay-checkout", { detail }));
}

interface PayServiceButtonProps {
  serviceSlug: string;
  serviceName: string;
  label?: string;
  className?: string;
}

export default function PayServiceButton({
  serviceSlug,
  serviceName,
  label = "Pay ₹2 & Book Now",
  className = "px-6 py-3 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-xs sm:text-sm uppercase tracking-wider hover:opacity-95 transition-opacity cursor-pointer",
}: PayServiceButtonProps) {
  return (
    <button
      type="button"
      onClick={() => openRazorpayCheckout({ serviceSlug, serviceName })}
      className={className}
    >
      {label}
    </button>
  );
}
