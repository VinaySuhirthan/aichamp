import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="bg-[#090909] text-[#FFF4E5] min-h-[75vh] flex items-center justify-center px-4 pt-28 pb-20">
      <div className="max-w-xl w-full text-center rounded-2xl border-2 border-[#FF5A00]/80 bg-[#141414] p-8 sm:p-10">
        <p className="text-xs font-mono font-black uppercase tracking-widest text-[#FF8533] mb-2">
          404 · Page Not Found
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-black text-[#FFF4E5] mb-3">
          We Couldn&apos;t Find That Page
        </h1>
        <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold mb-7">
          The link may have moved or no longer exists. Explore our homepage or browse all 20 AI Biz Champ services below.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-xs sm:text-sm uppercase tracking-wider no-underline"
          >
            Go to Homepage
          </Link>
          <Link
            href="/services"
            className="px-6 py-3 rounded-full border-2 border-[#FF5A00] bg-[#090909] text-[#FFF4E5] font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-[#FF5A00] transition-colors no-underline"
          >
            Explore Services
          </Link>
        </div>
      </div>
    </div>
  );
}
