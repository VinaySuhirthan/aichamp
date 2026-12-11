"use client";

import React from "react";

export function openPaymentHistory() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("open-payment-history"));
}

export default function PaymentHistoryButton() {
  return (
    <button
      type="button"
      onClick={openPaymentHistory}
      className="px-4 py-1.5 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] hover:bg-[#FF5A00] font-mono font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
    >
      Payment Status &amp; History
    </button>
  );
}
