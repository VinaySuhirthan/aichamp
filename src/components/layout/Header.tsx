"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { nav, site } from "@/content/content";
import MobileMenu from "./MobileMenu";

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let prevHidden = false;

    const onScroll = () => {
      const y = window.scrollY;
      const isHidden = y > lastScrollY.current && y > 200;
      if (isHidden !== prevHidden) {
        prevHidden = isHidden;
        setHidden(isHidden);
      }
      lastScrollY.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-3 sm:top-5 inset-x-0 z-50 flex justify-center px-3 sm:px-6 transition-all duration-300 pointer-events-none ${
          hidden ? "-translate-y-28 opacity-0" : "translate-y-0 opacity-100"
        }`}
        role="banner"
      >
        {/* Outer 2.5px Liquid Orange & Cream Border Wrapper */}
        <div className="pointer-events-auto w-full max-w-6xl liquid-rgb-border-wrapper">
          {/* Inner Navbar Content (Premium Black Surface) */}
          <div className="liquid-rgb-inner flex items-center justify-between px-4 sm:px-6 py-2 sm:py-2.5">
            {/* Brand Logo & Wordmark */}
            <Link
              href="/"
              className="flex items-center gap-3 no-underline group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] rounded-full p-1"
              aria-label={`${site.name} — Home`}
            >
              <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[#FF5A00] bg-[#FFF4E5] shadow-[0_0_14px_rgba(255,90,0,0.45)] group-hover:scale-105 group-hover:border-[#FFF4E5] transition-all duration-300 flex-shrink-0">
                <Image
                  src="/images/ai-champ-top-logo.png"
                  alt="AI Biz Champ Brand Mark"
                  width={36}
                  height={36}
                  className="object-cover w-full h-full rounded-full"
                  priority
                />
              </div>
              <span className="font-heading font-black text-[#FFF4E5] text-lg sm:text-xl tracking-tight group-hover:text-[#FF5A00] transition-colors">
                {site.name}
              </span>
            </Link>

            {/* Desktop Nav Items */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
              <Link
                href="/#hero"
                className="px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-black uppercase tracking-wider text-[#FFF4E5] bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] border-2 border-[#FFF4E5]/85 shadow-[0_0_18px_rgba(255,90,0,0.55)] transition-all duration-200 no-underline"
              >
                Home
              </Link>
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={`/${item.href}`}
                  className="px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-[#FFF4E5] border border-transparent hover:border-[#FF5A00] hover:text-[#FF5A00] hover:bg-[#FF5A00]/15 transition-all duration-200 no-underline"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right Action CTA Button */}
            <div className="flex items-center gap-3">
              <Link
                href="/#contact"
                className="hidden sm:inline-flex items-center px-5 py-2 rounded-full text-xs sm:text-[13px] font-black uppercase tracking-wider bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 shadow-[0_0_20px_rgba(255,90,0,0.5)] hover:shadow-[0_0_28px_rgba(255,90,0,0.75)] hover:scale-105 transition-all duration-300 no-underline"
                aria-label="Book a consultation with AI Biz Champ"
              >
                Contact Us
              </Link>

              {/* Mobile Hamburger Toggle */}
              <button
                className="md:hidden flex flex-col gap-[5px] p-2 min-h-[42px] min-w-[42px] items-center justify-center rounded-full border-2 border-[#FF5A00]/80 hover:bg-[#FF5A00]/20 transition-colors"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span
                  className="block w-5 h-[2.5px] bg-[#FFF4E5] transition-transform duration-300 origin-center"
                  style={{ transform: menuOpen ? "translateY(7.5px) rotate(45deg)" : "" }}
                />
                <span
                  className="block w-5 h-[2.5px] bg-[#FFF4E5] transition-opacity duration-300"
                  style={{ opacity: menuOpen ? 0 : 1 }}
                />
                <span
                  className="block w-5 h-[2.5px] bg-[#FFF4E5] transition-transform duration-300 origin-center"
                  style={{ transform: menuOpen ? "translateY(-7.5px) rotate(-45deg)" : "" }}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        id="mobile-menu"
      />
    </>
  );
}
