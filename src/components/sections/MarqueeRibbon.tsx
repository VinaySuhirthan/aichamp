"use client";

import React from "react";
import Floating3DShape from "@/components/ui/Floating3DShape";

const capabilities = [
  { icon: "⚡", label: "Autonomous AI Agents", category: "Core Intelligence" },
  { icon: "✦", label: "Neural Video & Avatars", category: "Generative Media" },
  { icon: "◈", label: "Custom Enterprise LLMs", category: "Deep Tech" },
  { icon: "★", label: "Smart CRM & ERP Automations", category: "Workflow" },
  { icon: "⬡", label: "Bespoke AI Publishing", category: "Authority" },
  { icon: "●", label: "Predictive Analytics", category: "Data Science" },
  { icon: "✦", label: "8K Ultra-HD Generative Art", category: "Visual Design" },
  { icon: "◈", label: "Patent-Backed Frameworks", category: "Research" },
];

const stats = [
  { value: "30+ Years", label: "Academic & AI Leadership", sub: "Doctoral Supervision" },
  { value: "200+", label: "Advanced AI Stacks Mastered", sub: "Harnessed & Taught" },
  { value: "7 Patents", label: "Digital & Deep-Tech Innovations", sub: "4 Granted Global" },
  { value: "100%", label: "Custom Human + AI Craft", sub: "Production Guaranteed" },
];

export default function MarqueeRibbon() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#090909] via-[#101010] to-[#090909] border-y-2 border-[#FF5A00]/75 py-8 sm:py-12 select-none">
      {/* Floating 3D Bubbles on Outer Borders */}
      <Floating3DShape
        variant="sphere"
        theme="rose"
        size={135}
        path={4}
        delay={-16}
        className="-left-10 top-1/2 -translate-y-1/2 hidden lg:block"
      />
      <Floating3DShape
        variant="ellipsoid"
        theme="ice"
        size={145}
        path={8}
        delay={-28}
        className="-right-12 top-1/2 -translate-y-1/2 hidden lg:block"
      />

      {/* Visibly Luminous Ambient Drifting Orbs */}
      <div className="animate-drift-1 absolute -top-12 left-1/4 w-[450px] h-[300px] rounded-full pointer-events-none z-0 ambient-glow-cyan opacity-90" />
      <div className="animate-drift-2 absolute -bottom-10 right-1/4 w-[480px] h-[320px] rounded-full pointer-events-none z-0 ambient-glow-lavender opacity-90" />
      
      {/* Floating particles */}
      <div className="ambient-spark w-2 h-2 top-4 left-[20%] [animation-delay:1s]" />
      <div className="ambient-spark w-2.5 h-2.5 bottom-4 right-[25%] [animation-delay:3.5s]" />

      {/* Subtle Dot Mesh */}
      <div className="absolute inset-0 bg-dot-subtle opacity-30 pointer-events-none z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8">
        {/* Top Tier: Key Trust Metrics in Refined Agency Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="group relative p-5 sm:p-6 rounded-2xl bg-[#141414]/95 backdrop-blur-md border-2 border-[#FF5A00]/80 shadow-[0_0_20px_rgba(255,90,0,0.2)] hover:shadow-[0_12px_32px_rgba(255,90,0,0.45)] hover:border-[#FFF4E5] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#FF5A00] group-hover:scale-125 transition-transform" />
                <span className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#FFF4E5] group-hover:text-[#FF5A00] transition-colors">
                  {stat.value}
                </span>
              </div>
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#FFF4E5] mt-1">
                {stat.label}
              </span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF8533] mt-1">
                {stat.sub}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Animated Divider Line */}
      <div className="relative w-full max-w-6xl mx-auto px-4 mb-6">
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#FF5A00]/80 to-transparent" />
      </div>

      {/* Bottom Tier: Infinite Luxury Capability Stream */}
      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="flex whitespace-nowrap animate-marquee-left hover:[animation-play-state:paused] py-1 cursor-default">
          {[...capabilities, ...capabilities, ...capabilities].map((item, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-2.5 mx-2.5 sm:mx-3 px-5 sm:px-6 py-3 rounded-full bg-[#141414]/95 backdrop-blur-md border-2 border-[#FF5A00]/75 hover:border-[#FFF4E5] hover:bg-[#1C1C1C] hover:shadow-[0_6px_24px_rgba(255,90,0,0.4)] hover:scale-[1.02] transition-all duration-300"
            >
              <span className="text-sm sm:text-base text-[#FF5A00] font-bold">
                {item.icon}
              </span>
              <span className="text-sm sm:text-base font-extrabold tracking-wide uppercase text-[#FFF4E5]">
                {item.label}
              </span>
              <span className="hidden sm:inline-block text-xs font-bold tracking-widest uppercase text-[#F7E4C8] pl-2.5 border-l-2 border-[#FF5A00]/60">
                {item.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
