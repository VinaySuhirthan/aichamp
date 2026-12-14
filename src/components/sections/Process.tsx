"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { process } from "@/content/content";
import Floating3DShape from "@/components/ui/Floating3DShape";

gsap.registerPlugin(ScrollTrigger);

const stepMilestones = [
  "Strategic Discovery & Scope",
  "Design Tokens & Specs",
  "Production & AI Sprints",
  "QA Review & Deployment",
];

function StageIcon({ index }: { index: number }) {
  if (index === 0) {
    // 01: Search icon
    return (
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    );
  }
  if (index === 1) {
    // 02: Design tools icon (crossed pencil & ruler)
    return (
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M15 4 20 9 8 21H3v-5L15 4Z" />
        <path d="m12.5 6.5 5 5" />
        <path d="M4 10 10 4l3 3" />
        <path d="m14 14 6 6-3 3-6-6" />
      </svg>
    );
  }
  if (index === 2) {
    // 03: Code </> icon
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m8 17-5-5 5-5" />
        <path d="m16 7 5 5-5 5" />
        <path d="m14 5-4 14" />
      </svg>
    );
  }
  // 04: Rocket icon
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

function CardWatermark({ index }: { index: number }) {
  if (index === 0) {
    // Target / radiating nodes for Discover
    return (
      <svg
        width="115"
        height="115"
        viewBox="0 0 120 120"
        fill="none"
        stroke="#FF5A00"
        strokeWidth="1.6"
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-7 opacity-30"
      >
        <circle cx="64" cy="64" r="14" />
        <circle cx="64" cy="64" r="28" />
        <line x1="64" y1="16" x2="64" y2="36" />
        <line x1="64" y1="92" x2="64" y2="112" />
        <line x1="16" y1="64" x2="36" y2="64" />
        <line x1="92" y1="64" x2="112" y2="64" />
        <line x1="30" y1="30" x2="44" y2="44" />
        <line x1="84" y1="84" x2="98" y2="98" />
        <line x1="98" y1="30" x2="84" y2="44" />
        <line x1="44" y1="84" x2="30" y2="98" />
        <circle cx="64" cy="14" r="3" fill="#FF5A00" />
        <circle cx="64" cy="114" r="3" fill="#FF5A00" />
        <circle cx="14" cy="64" r="3" fill="#FF5A00" />
        <circle cx="114" cy="64" r="3" fill="#FF5A00" />
        <circle cx="28" cy="28" r="2.5" fill="#FF5A00" />
        <circle cx="100" cy="28" r="2.5" fill="#FF5A00" />
        <circle cx="28" cy="100" r="2.5" fill="#FF5A00" />
        <circle cx="100" cy="100" r="2.5" fill="#FF5A00" />
      </svg>
    );
  }
  if (index === 1) {
    // Isometric stacked grid planes for Design
    return (
      <svg
        width="124"
        height="110"
        viewBox="0 0 130 115"
        fill="none"
        stroke="#FF5A00"
        strokeWidth="1.4"
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-7 opacity-30"
      >
        {/* Top isometric grid */}
        <polygon points="65,12 115,36 65,60 15,36" fill="#FF5A00" fillOpacity="0.08" />
        <line x1="40" y1="24" x2="90" y2="48" />
        <line x1="90" y1="24" x2="40" y2="48" />
        <line x1="28" y1="30" x2="78" y2="54" />
        <line x1="52" y1="18" x2="102" y2="42" />
        {/* Bottom isometric grid */}
        <polygon points="65,44 115,68 65,92 15,68" />
        <line x1="40" y1="56" x2="90" y2="80" />
        <line x1="90" y1="56" x2="40" y2="80" />
        <line x1="65" y1="60" x2="65" y2="92" />
      </svg>
    );
  }
  if (index === 2) {
    // Code window wireframe for Build
    return (
      <svg
        width="126"
        height="104"
        viewBox="0 0 130 105"
        fill="none"
        stroke="#FF5A00"
        strokeWidth="1.5"
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-6 opacity-30"
      >
        <rect x="12" y="12" width="106" height="80" rx="8" fill="#FF5A00" fillOpacity="0.05" />
        <line x1="12" y1="28" x2="118" y2="28" />
        <circle cx="22" cy="20" r="2" fill="#FF5A00" />
        <circle cx="30" cy="20" r="2" fill="#FF5A00" />
        <circle cx="38" cy="20" r="2" fill="#FF5A00" />
        <text
          x="22"
          y="47"
          fill="#FF5A00"
          stroke="none"
          fontSize="12"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {"</>"}
        </text>
        <line x1="22" y1="58" x2="76" y2="58" />
        <line x1="22" y1="68" x2="98" y2="68" />
        <line x1="34" y1="78" x2="84" y2="78" />
      </svg>
    );
  }
  // 04: 3D checked box for Deliver
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 120 120"
      fill="none"
      stroke="#FF5A00"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none absolute right-3 bottom-7 opacity-35"
    >
      <polygon points="60,18 100,40 60,62 20,40" fill="#FF5A00" fillOpacity="0.07" />
      <polygon points="20,40 60,62 60,102 20,80" />
      <polygon points="100,40 60,62 60,102 100,80" />
      <path d="m49 39 8 8 15-15" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export default function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const steps = stepsRef.current?.querySelectorAll(".process-step");
      if (steps) {
        steps.forEach((s) => {
          (s as HTMLElement).style.opacity = "1";
          (s as HTMLElement).style.transform = "none";
        });
      }
    }, 600);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const steps = stepsRef.current?.querySelectorAll(".process-step");
      if (!steps) return;

      gsap.fromTo(
        steps,
        { opacity: 0.3, y: 25 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: { trigger: stepsRef.current, start: "top 90%", once: true },
          onComplete: () => {
            gsap.set(steps, { clearProps: "opacity,transform" });
          },
        }
      );

      steps.forEach((step) => {
        gsap.from(step.querySelector(".process-step__number"), {
          opacity: 0,
          scale: 0.8,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: step, start: "top 85%" },
        });
      });
    });
    return () => {
      clearTimeout(timer);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="process"
      className="py-16 md:py-24 bg-[#080809] relative overflow-hidden border-t-2 border-[#FF5A00]/75"
      aria-labelledby="process-heading"
    >
      {/* ── Subtle Dark Grid Pattern Background ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-65"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
        }}
      />

      {/* Soft Ambient Orange Under-Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 -translate-x-1/2 w-[820px] h-[260px] rounded-full z-0"
        style={{
          background: "radial-gradient(ellipse at center, rgba(255,90,0,0.16) 0%, transparent 72%)",
          filter: "blur(60px)",
        }}
      />

      {/* ── Floating 3D Bubbles on Outer Borders ── */}
      <Floating3DShape
        variant="sphere"
        theme="ice"
        size={160}
        path={2}
        delay={-12}
        className="-left-14 sm:-left-20 top-1/4 hidden sm:block"
      />
      <Floating3DShape
        variant="pill"
        theme="lavender"
        size={135}
        path={6}
        delay={-24}
        className="-right-12 sm:-right-18 top-1/2 hidden sm:block"
      />

      <div className="container relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] text-xs font-sans font-black tracking-wider uppercase mb-3 shadow-[0_0_16px_rgba(255,90,0,0.3)]">
            <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
            <span>HOW WE WORK</span>
          </div>

          <h2
            id="process-heading"
            className="font-heading text-4xl sm:text-5xl lg:text-6xl text-[#FFF4E5] font-black tracking-tight leading-tight"
          >
            Engineering With <span className="text-[#FF5A00]">Precision</span>
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#F7E4C8] max-w-2xl font-sans font-semibold leading-relaxed">
            Every client partnership follows an airtight four-stage operational pipeline engineered for velocity and guaranteed quality.
          </p>
        </div>

        {/* ── Header Row: ✦ OUR PROCESS + METHODOLOGY + Orange Progress Bar ── */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 mb-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#FF5A00]/80 bg-[#1B0E06]/90 text-[#FF8533] text-[11px] font-mono font-black tracking-wider uppercase shadow-[0_0_18px_rgba(255,90,0,0.28)] shrink-0">
            <span className="text-[#FF5A00]" aria-hidden="true">✦</span>
            <span>OUR PROCESS</span>
          </span>

          <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#8E8E93] shrink-0">
            METHODOLOGY
          </span>

          <div className="relative flex-1 min-w-[120px] h-[2px] bg-[#262628] rounded-full flex items-center">
            {/* Active Orange Fill */}
            <div className="relative h-full w-[42%] bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] rounded-full shadow-[0_0_10px_rgba(255,90,0,0.65)]">
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FF5A00] shadow-[0_0_8px_#FF5A00]" />
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FF8533] shadow-[0_0_12px_#FF5A00]" />
            </div>
            <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#444448]" />
          </div>
        </div>

        {/* ── 4-Card Process Grid ── */}
        <div
          ref={stepsRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
        >
          {process.steps.map((step, i) => (
            <div
              key={step.number}
              className="process-step group relative overflow-hidden p-6 rounded-2xl bg-[#0F0F10]/95 backdrop-blur-md border border-[#2A2A2E] shadow-[inset_0_1px_0_rgba(255,102,0,0.55),inset_0_-1px_0_rgba(255,102,0,0.45),0_10px_30px_rgba(0,0,0,0.6)] hover:border-[#FF5A00]/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[340px]"
            >
              {/* Soft Top & Bottom Orange Edge Glow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-4 h-px bg-gradient-to-r from-transparent via-[#FF6600] to-transparent opacity-90"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-12 bg-[radial-gradient(ellipse_at_top,rgba(255,90,0,0.22),transparent_70%)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 inset-x-4 h-px bg-gradient-to-r from-transparent via-[#FF6600]/85 to-transparent opacity-85"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-12 bg-[radial-gradient(ellipse_at_bottom,rgba(255,90,0,0.18),transparent_70%)]"
              />

              {/* Faint Orange Wireframe Watermark in Bottom-Right */}
              <CardWatermark index={i} />

              <div className="relative z-10">
                {/* Stage Pill + Large Glowing Outlined Number */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#FFFFFF] font-black bg-gradient-to-r from-[#FF5A00] to-[#FF6E1A] px-3 py-1.5 rounded-lg shadow-[0_4px_16px_rgba(255,90,0,0.45)]">
                    <StageIcon index={i} />
                    <span>STAGE</span>
                  </span>

                  <span
                    className="process-step__number font-heading font-black text-5xl sm:text-[54px] leading-none select-none tracking-tighter"
                    style={{
                      color: "rgba(255, 90, 0, 0.08)",
                      WebkitTextStroke: "1.6px #FF6A1A",
                      filter: "drop-shadow(0 0 10px rgba(255, 90, 0, 0.5))",
                    }}
                  >
                    {step.number}
                  </span>
                </div>

                {/* Uniform Bold White Title */}
                <h3 className="font-heading text-2xl text-[#FFFFFF] font-black tracking-tight mb-3">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="text-[#D4CEC3] font-sans font-medium text-sm leading-relaxed mb-6">
                  {step.description}
                </p>
              </div>

              {/* Bottom Deliverable Pill (No Checkmark, No Truncation) */}
              <div className="relative z-10 pt-2">
                <div className="w-full rounded-full bg-[#150E0A]/90 border border-[#FF5A00]/45 px-3 py-2 text-center shadow-[inset_0_0_12px_rgba(255,90,0,0.1)]">
                  <span className="text-[11px] sm:text-xs font-mono font-semibold text-[#F7E4C8] whitespace-nowrap">
                    {stepMilestones[i]}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
