"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="bg-[#090909] text-[#FFF4E5] min-h-[75vh] flex items-center justify-center px-4 pt-28 pb-20">
      <div className="max-w-xl w-full text-center rounded-2xl border-2 border-[#FF5A00]/80 bg-[#141414] p-8 sm:p-10">
        <p className="text-xs font-mono font-black uppercase tracking-widest text-[#FF8533] mb-2">
          Unexpected Error
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-black text-[#FFF4E5] mb-3">
          Something Went Wrong
        </h1>
        <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold mb-7">
          Please try reloading this view or return to the AI Biz Champ homepage or services directory.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-xs sm:text-sm uppercase tracking-wider cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/services"
            className="px-6 py-3 rounded-full border-2 border-[#FF5A00] bg-[#090909] text-[#FFF4E5] font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-[#FF5A00] transition-colors no-underline"
          >
            Browse Services
          </Link>
        </div>
      </div>
    </div>
  );
}
