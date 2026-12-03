"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { hero } from "@/content/content";
import Floating3DShape from "@/components/ui/Floating3DShape";

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = dynamic(() => import("@/components/ui/HeroCanvas"), {
  ssr: false,
  loading: () => null,
});

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const section = sectionRef.current;
    const badge = badgeRef.current;
    const headline = headlineRef.current;
    const sub = subRef.current;
    const ctas = ctasRef.current;

    if (!section || !badge || !headline || !sub || !ctas) return;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.1 });

      tl.from(badge, { opacity: 0, y: -15, scale: 0.9, duration: 0.6 })
        .from(headline.children, { y: 25, opacity: 0, stagger: 0.1, duration: 0.7 }, "-=0.3")
        .from(sub, { opacity: 0, y: 15, duration: 0.5 }, "-=0.35")
        .from(ctas.children, { opacity: 0, y: 12, stagger: 0.08, duration: 0.5 }, "-=0.25");

      gsap.to(headline, {
        y: -30,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="hero relative min-h-[90dvh] sm:min-h-screen flex flex-col justify-center items-center text-center overflow-hidden pt-20 sm:pt-24 pb-10 px-4 bg-[#090909]"
      aria-label="Hero section"
    >
      {/* 3D WebGL Background Canvas with Undulating Silk Wave & Orbital Rings */}
      <HeroCanvas />

      {/* Top-Right Front Page Brand Logo */}
      <div className="absolute top-20 right-4 sm:top-24 sm:right-8 z-20 pointer-events-none select-none">
        <div className="relative w-16 h-12 sm:w-24 sm:h-16 rounded-2xl bg-[#FFF4E5]/95 border-2 border-[#FF5A00]/80 p-1.5 sm:p-2 shadow-[0_0_24px_rgba(255,90,0,0.35)]">
          <Image
            src="/images/ai-champ-top-logo.png"
            alt="AI Biz Champ Logo"
            fill
            className="object-contain p-1"
            sizes="(max-width: 640px) 64px, 96px"
            priority
          />
        </div>
      </div>

      {/* ── Flowing Liquid Texture Shape 1 (Top Left Ambient Fanta Orange Wave) ── */}
      <div
        className="animate-fluid-1 absolute top-[22%] left-[18%] -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] pointer-events-none z-0"
        style={{
          background: "radial-gradient(circle at 40% 40%, rgba(255, 90, 0, 0.34) 0%, rgba(255, 133, 51, 0.18) 45%, transparent 75%)",
          filter: "blur(75px)",
        }}
      />

      {/* ── Flowing Liquid Texture Shape 2 (Bottom Right Ambient Vanilla Cream & Orange Wave) ── */}
      <div
        className="animate-fluid-2 absolute top-[68%] right-[16%] translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[540px] sm:h-[540px] pointer-events-none z-0"
        style={{
          background: "radial-gradient(circle at 60% 60%, rgba(255, 90, 0, 0.28) 0%, rgba(255, 244, 229, 0.16) 50%, transparent 75%)",
          filter: "blur(80px)",
        }}
      />

      {/* Antigravity Prismatic Aura - Fanta Orange / Vanilla Cream */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] sm:w-[700px] sm:h-[700px] rounded-full pointer-events-none z-0"
        style={{
          background: "conic-gradient(from var(--rgb-angle, 0deg), rgba(255, 90, 0, 0.28) 0%, rgba(255, 133, 51, 0.22) 25%, rgba(255, 244, 229, 0.24) 50%, rgba(255, 90, 0, 0.22) 75%, rgba(255, 90, 0, 0.28) 100%)",
          filter: "blur(90px)",
          animation: "rgb-rotate 14s linear infinite",
        }}
      />

      {/* Subtle bottom fade */}
      <div
        className="absolute bottom-0 inset-x-0 h-28 pointer-events-none z-0"
        style={{
          background: "linear-gradient(to top, #090909 0%, rgba(9,9,9,0.78) 60%, transparent 100%)",
        }}
      />

      {/* ── 3D Decorative Floating Gradient Bubbles on Outer Borders ── */}
      <Floating3DShape
        variant="sphere"
        theme="cyan"
        size={170}
        path={1}
        delay={-6}
        className="-left-12 sm:-left-16 top-[22%] hidden sm:block"
      />
      <Floating3DShape
        variant="blob"
        theme="lavender"
        size={185}
        path={5}
        delay={-14}
        className="-right-14 sm:-right-20 top-[30%] hidden sm:block"
      />
      <Floating3DShape
        variant="ellipsoid"
        theme="mint"
        size={145}
        path={3}
        delay={-22}
        className="-left-10 bottom-[16%] hidden lg:block"
      />
      <Floating3DShape
        variant="sphere"
        theme="rose"
        size={150}
        path={7}
        delay={-9}
        className="-right-12 bottom-[20%] hidden lg:block"
      />

      {/* Floating subtle particle sparks */}
      <div className="ambient-spark w-2 h-2 top-[20%] left-[16%] [animation-delay:0.5s]" />
      <div className="ambient-spark w-2.5 h-2.5 top-[38%] right-[18%] [animation-delay:3s]" />
      <div className="ambient-spark w-2 h-2 top-[68%] left-[22%] [animation-delay:1.5s]" />

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-[1000px] mx-auto flex flex-col items-center">
        {/* Top Floating Category Badge with Bright Orange Outline */}
        <div
          ref={badgeRef}
          className="rgb-border-pill rgb-soft-glow inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#141414]/95 backdrop-blur-md mb-4 shadow-[0_4px_22px_rgba(255,90,0,0.4)] cursor-default select-none border-2 border-[#FF5A00]"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A00] shadow-[0_0_12px_#FF5A00] animate-pulse" />
          <span className="text-sm font-black tracking-wider uppercase text-[#FFF4E5]">
            AI Biz Champ
          </span>
        </div>

        {/* Master Headline: 3 Clean Lines */}
        <h1
          ref={headlineRef}
          className="font-sans font-black tracking-[-0.025em] uppercase leading-[0.98] flex flex-col items-center select-none"
        >
          <span className="block text-4xl sm:text-6xl md:text-7xl font-black text-[#FFF4E5] pb-0.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
            Empowering The
          </span>

          {/* High-Impact Vibrant Gradient Filled NEXT-GEN (Fanta Orange Primary) */}
          <span className="brand-gradient-fill block text-5xl sm:text-7xl md:text-8xl lg:text-[92px] font-black tracking-tight my-1 bg-gradient-to-r from-[#FF5A00] via-[#FF8533] to-[#FFF4E5] bg-clip-text text-transparent drop-shadow-[0_6px_26px_rgba(255,90,0,0.55)] pb-1" style={{ WebkitTextStroke: "0px transparent" }}>
            NEXT-GEN
          </span>

          <span className="block text-4xl sm:text-6xl md:text-7xl font-black text-[#FFF4E5] pb-0.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
            AI Revolution
          </span>
        </h1>

        {/* Subtitle */}
        <p
          ref={subRef}
          className="text-sm sm:text-base md:text-lg text-[#F7E4C8] font-bold max-w-xl mt-4 mb-6 leading-relaxed"
        >
          Pioneers in high-impact AI agents, video, and automated growth systems — led by{" "}
          <span className="text-[#FFF4E5] font-black underline decoration-[#FF5A00] decoration-2 underline-offset-4">Dr. G. Nalinipriya</span>, Professor & AI Specialist.
        </p>

        {/* Action CTAs: Dual-Tone Actions */}
        <div ref={ctasRef} className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={hero.cta1.href || "#services"}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] border-2 border-[#FFF4E5]/90 font-black text-sm sm:text-base tracking-wider uppercase transition-all duration-300 hover:scale-105 hover:shadow-[0_0_28px_rgba(255,90,0,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E5]"
            aria-label="Explore our services"
          >
            <span>{hero.cta1.label || "View Services"}</span>
            <ArrowIcon />
          </a>
          <a
            href={hero.cta2.href || "#contact"}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border-2 border-[#FF5A00] bg-[#141414]/95 backdrop-blur-md text-[#FFF4E5] font-black text-sm sm:text-base tracking-wider uppercase transition-all duration-300 hover:bg-[#FF5A00] hover:border-[#FFF4E5] hover:scale-105 hover:shadow-[0_4px_24px_rgba(255,90,0,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00]"
            aria-label="Book a consultation"
          >
            <span>{hero.cta2.label || "Book Consultation"}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}
