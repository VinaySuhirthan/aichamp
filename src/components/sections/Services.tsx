"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import Image from "next/image";
import Floating3DShape from "@/components/ui/Floating3DShape";
import { allServices, type ServiceItem } from "@/data/services";

gsap.registerPlugin(ScrollTrigger);

/* ─── Premium Editorial Service Card (100% Fully Visible, Zero Clipping) ─── */
function ServiceCard({
  item,
  onOpenSpec,
}: {
  item: ServiceItem;
  onOpenSpec: (item: ServiceItem) => void;
}) {
  return (
    <div
      onClick={() => onOpenSpec(item)}
      className="group relative flex flex-col justify-between rounded-2xl border-2 border-[#FF5A00]/80 bg-[#141414] p-3.5 sm:p-4 transition-all duration-300 cursor-pointer shadow-[0_0_22px_rgba(255,90,0,0.18)] hover:shadow-[0_12px_30px_rgba(255,90,0,0.45)] hover:border-[#FFF4E5] hover:-translate-y-0.5 w-full h-full min-h-[325px] max-h-[365px] select-none"
    >
      <div>
        {/* Authentic 16:9 Image Frame */}
        <div className="relative w-full aspect-[16/9] max-h-[120px] sm:max-h-[132px] rounded-xl overflow-hidden bg-[#0D0D0D] border-2 border-[#FF5A00]/60 mb-2 shrink-0">
          <Image
            src={item.imageSrc}
            alt={item.imageAlt}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
          />
        </div>

        {/* Minimal Editorial Category & Index Moniker */}
        <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#F7E4C8] font-bold uppercase mb-0.5">
          <span className="truncate max-w-[220px]">{item.categoryLabel}</span>
          <span className="font-black text-[#FF5A00] shrink-0">{item.number}</span>
        </div>

        {/* Title */}
        <h3 className="font-heading text-base sm:text-lg font-black text-[#FFF4E5] group-hover:text-[#FF5A00] transition-colors leading-snug tracking-tight mb-1 line-clamp-1">
          {item.name}
        </h3>

        {/* Clear, readable editorial description */}
        <p className="text-[#F7E4C8] text-xs sm:text-sm font-semibold leading-snug mb-1.5 font-sans line-clamp-2">
          {item.description}
        </p>

        {/* Curated Editorial Highlights */}
        <ul className="space-y-1 border-t border-[#FF5A00]/40 pt-1.5 mb-1.5">
          {item.deliverables.slice(0, 2).map((deliv, di) => (
            <li key={di} className="flex items-center gap-2 text-xs font-bold text-[#FFF4E5] font-sans">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A00] shrink-0" />
              <span className="truncate">{deliv}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Clean Footer Action Bar - Fully Visible and Anchored at Bottom */}
      <div className="pt-1.5 border-t border-[#FF5A00]/40 flex items-center justify-between text-xs font-sans shrink-0">
        <span className="text-[#F7E4C8] font-mono text-[11px] font-bold">
          Turnaround: <strong className="text-[#FFF4E5] font-black">{item.sla}</strong>
        </span>

        <span className="inline-flex items-center gap-1 font-black text-[#FF5A00] group-hover:text-[#FFF4E5] transition-colors">
          <span>Explore Service</span>
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </span>
      </div>
    </div>
  );
}

/* ─── Main Section: Stable Pinned Layout (Heading + Controls Stationary Above Cards) ─── */
export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinnedStageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [filter, setFilter] = useState<"all" | "tech" | "video" | "publishing" | "visual">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [currentGroup, setCurrentGroup] = useState<number>(1);
  const currentGroupRef = useRef<number>(1);
  const [cardWidth, setCardWidth] = useState<number>(380);

  // Filter capabilities
  const filteredServices = useMemo(() => {
    return allServices.filter((s) => {
      const matchesCategory = filter === "all" || s.category === filter;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        s.name.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q) ||
        s.techStack.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.deliverables.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [filter, searchQuery]);

  // Total groups of 3 cards
  const totalGroups = Math.max(1, Math.ceil(filteredServices.length / 3));
  // currentGroup is state-managed on set transitions only to eliminate 60fps React re-renders

  // ── Compute Exact Viewport-Based Card Width ──
  const updateCardDimensions = useCallback(() => {
    if (!viewportRef.current) return;
    const vw = viewportRef.current.clientWidth;
    if (vw <= 0) return;

    // Desktop: exactly 3 cards side by side, 2 gaps of 24px (48px total)
    // Tablet: exactly 2 cards side by side, 1 gap of 24px
    // Mobile: 1 card
    let w: number;
    if (window.innerWidth >= 1024) {
      w = (vw - 48) / 3;
    } else if (window.innerWidth >= 768) {
      w = (vw - 24) / 2;
    } else {
      w = vw - 24;
    }

    const finalW = Math.max(280, Math.floor(w));
    setCardWidth(finalW);
  }, []);

  // ── PINNED SECTION ANIMATION (Heading & Controls Stationary Above Cards) ──
  useEffect(() => {
    updateCardDimensions();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const pinnedStage = pinnedStageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!pinnedStage || !viewport || !track) return;

    if (scrollTriggerRef.current) {
      scrollTriggerRef.current.kill();
      scrollTriggerRef.current = null;
    }

    const setupCarousel = () => {
      updateCardDimensions();

      const visibleWidth = viewport.clientWidth;
      const totalWidth = track.scrollWidth;
      const scrollDist = totalWidth - visibleWidth;

      // If all items fit within visible viewport (e.g. 3 or fewer), no horizontal scroll is needed
      if (scrollDist <= 10) {
        gsap.set(track, { x: 0 });
        if (progressBarRef.current) progressBarRef.current.style.width = "100%";
        setCurrentGroup(1);
        currentGroupRef.current = 1;
        return;
      }

      // Vertical distance linked to scroll: comfortable scroll pacing
      const pinDistance = (totalGroups - 1) * 750;
      const cardsPerView = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
      const maxCardSteps = Math.max(1, filteredServices.length - cardsPerView);

      // Pin the section stage at top 72px (below navbar)
      // Heading and controls remain completely stationary inside the pinned container above the cards
      const trigger = ScrollTrigger.create({
        id: "services-horizontal-carousel",
        trigger: pinnedStage,
        pin: true,
        start: "top 72px",
        end: () => `+=${pinDistance}`,
        scrub: 0.6,
        snap: {
          snapTo: 1 / maxCardSteps,
          duration: { min: 0.15, max: 0.4 },
          ease: "power2.out",
        },
        anticipatePin: 0,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const x = -self.progress * scrollDist;
          gsap.set(track, { x });

          if (progressBarRef.current) {
            const pct = Math.max(15, Math.round(self.progress * 100));
            progressBarRef.current.style.width = `${pct}%`;
          }

          const newGroup = Math.min(totalGroups, Math.floor(self.progress * (totalGroups - 1) + 0.1) + 1);
          if (newGroup !== currentGroupRef.current) {
            currentGroupRef.current = newGroup;
            setCurrentGroup(newGroup);
          }
        },
      });

      scrollTriggerRef.current = trigger;
    };

    const timer = setTimeout(() => {
      setupCarousel();
      ScrollTrigger.refresh();
    }, 120);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setupCarousel();
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener("resize", onResize);

    return () => {
      clearTimeout(timer);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      if (scrollTriggerRef.current) {
        scrollTriggerRef.current.kill();
        scrollTriggerRef.current = null;
      }
      if (track) {
        gsap.set(track, { x: 0 });
      }
    };
  }, [filteredServices.length, totalGroups, filter, searchQuery, updateCardDimensions]);

  // Jump to specific set/group
  const goToGroup = (groupIdx: number) => {
    const trigger = scrollTriggerRef.current;
    if (!trigger || totalGroups <= 1) return;

    const cardsPerView = typeof window !== "undefined" ? (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1) : 3;
    const maxStartIdx = Math.max(1, filteredServices.length - cardsPerView);
    const targetCardIdx = Math.min(groupIdx * cardsPerView, maxStartIdx);
    const norm = targetCardIdx / maxStartIdx;
    const targetScroll = trigger.start + norm * (trigger.end - trigger.start);
    window.scrollTo({ top: targetScroll, behavior: "smooth" });
  };

  // Close modal on Escape
  useEffect(() => {
    if (!selectedService) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedService(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedService]);

  const handleAskAIAboutService = (service: ServiceItem) => {
    setSelectedService(null);
    const msg = `I would like to inquire about the ${service.name} capability (${service.stat.value}, ${service.techStack}). What are the deliverables and timeline?`;
    window.dispatchEvent(new CustomEvent("open-ai-chat", { detail: { message: msg } }));
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="bg-[#090909] relative border-t-2 border-[#FF5A00]/75"
      aria-labelledby="services-heading"
    >
      {/* ── STABLE PINNED STAGE (Holds Stationary Header + Stationary Controls + Moving Cards) ── */}
      <div
        ref={pinnedStageRef}
        className="relative w-full h-[calc(100dvh-72px)] min-h-[560px] max-h-[820px] pt-2.5 pb-2.5 sm:pt-3 sm:pb-3 flex flex-col justify-between overflow-hidden bg-[#090909]"
      >
        {/* ── Floating 3D Bubbles on Outer Margins (Preserving 3-Card Carousel) ── */}
        <Floating3DShape
          variant="sphere"
          theme="cyan"
          size={160}
          path={2}
          delay={-8}
          className="-left-14 sm:-left-20 top-1/3 hidden sm:block"
        />
        <Floating3DShape
          variant="blob"
          theme="lavender"
          size={175}
          path={6}
          delay={-18}
          className="-right-14 sm:-right-20 top-1/2 hidden sm:block"
        />

        {/* ── Visibly Luminous Continuous Ambient Background & Network Details ── */}
        <div className="animate-drift-1 absolute top-[15%] left-[8%] w-[520px] h-[360px] rounded-full pointer-events-none z-0 ambient-glow-cyan opacity-80" />
        <div className="animate-drift-2 absolute bottom-[8%] right-[10%] w-[500px] h-[340px] rounded-full pointer-events-none z-0 ambient-glow-lavender opacity-80" />
        <div className="absolute inset-0 bg-circuit-subtle opacity-30 pointer-events-none z-0" />
        
        {/* Floating subtle particle sparks */}
        <div className="ambient-spark w-2 h-2 top-[24%] left-[15%] [animation-delay:1.5s]" />
        <div className="ambient-spark w-2.5 h-2.5 bottom-[28%] right-[18%] [animation-delay:4s]" />
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col justify-between">
          {/* ── 1. STATIONARY SECTION HEADER (Visible across all 5 sets) ── */}
          <div className="mb-1.5 shrink-0">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] text-[11px] font-sans font-black tracking-wider uppercase mb-1 shadow-[0_0_14px_rgba(255,90,0,0.3)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A00]" />
              <span>OUR CAPABILITIES</span>
            </div>

            <h2
              id="services-heading"
              className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5] tracking-tight leading-tight"
            >
              AI Services, Built Around Your <span className="text-[#FF5A00]">Goals</span>
            </h2>

            <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#F7E4C8] max-w-3xl font-sans leading-snug line-clamp-1">
              20 specialized AI solutions across visual branding, video &amp; film, web, mobile apps, ChatGPT, and content publishing tailored to accelerate your growth.
            </p>
          </div>

          {/* ── 2. STATIONARY CONTROLS: CATEGORIES & SEARCH (Visible across all sets) ── */}
          <div className="mb-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-2 border-b-2 border-[#FF5A00]/50 shrink-0">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: "All Services", count: 20 },
                { id: "visual", label: "Brand & Visual", count: 3 },
                { id: "video", label: "Video & AI Film", count: 6 },
                { id: "tech", label: "Web, Apps & AI", count: 6 },
                { id: "publishing", label: "Content, Music & Research", count: 5 },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setFilter(cat.id as "all" | "tech" | "video" | "publishing" | "visual");
                    if (trackRef.current) gsap.set(trackRef.current, { x: 0 });
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-sans font-extrabold transition-all border-2 flex items-center gap-1.5 cursor-pointer ${
                    filter === cat.id
                      ? "bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-[#FFF4E5] shadow-[0_2px_16px_rgba(255,90,0,0.45)]"
                      : "bg-[#141414] text-[#FFF4E5] border-[#FF5A00]/60 hover:border-[#FFF4E5] hover:bg-[#FF5A00]/20"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[11px] font-mono font-black px-1.5 py-0.2 rounded-full ${
                      filter === cat.id ? "bg-[#090909] text-[#FFF4E5]" : "bg-[#090909] text-[#FF8533]"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-64 shrink-0">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#FF8533]">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (trackRef.current) gsap.set(trackRef.current, { x: 0 });
                }}
                placeholder="Search capabilities or deliverables..."
                className="w-full pl-9 pr-8 py-2 bg-[#141414] border-2 border-[#FF5A00]/70 rounded-xl text-sm font-semibold text-[#FFF4E5] placeholder-[#E6CFAF] focus:outline-none focus:border-[#FFF4E5] focus:ring-2 focus:ring-[#FF5A00]/50 font-sans shadow-xs transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#F7E4C8] hover:text-[#FFF4E5] cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* ── 3. SCROLL-DRIVEN HORIZONTAL CAROUSEL VIEWPORT (ONLY THIS MOVES) ── */}
          <div
            ref={viewportRef}
            className="relative w-full overflow-hidden flex-1 flex items-center py-1"
          >
            {filteredServices.length === 0 ? (
              <div className="w-full py-12 text-center bg-[#141414] rounded-2xl border-2 border-[#FF5A00] p-8 shadow-xs">
                <p className="font-heading text-lg font-black text-[#FFF4E5] mb-1.5">
                  No capabilities match &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-sm font-semibold text-[#F7E4C8] mb-3">
                  Try searching for &quot;Poster&quot;, &quot;Chatbot&quot;, &quot;Mobile App&quot;, or &quot;Avatar&quot;.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilter("all");
                  }}
                  className="px-5 py-2 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5] text-sm font-black cursor-pointer hover:opacity-95 transition-all shadow-sm"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div
                ref={trackRef}
                className="flex flex-nowrap items-stretch gap-6 will-change-transform select-none py-1"
                style={{ width: "max-content" }}
              >
                {filteredServices.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      width: `${cardWidth}px`,
                      flex: `0 0 ${cardWidth}px`,
                      minWidth: `${cardWidth}px`,
                      maxWidth: `${cardWidth}px`,
                    }}
                    className="shrink-0 flex flex-col"
                  >
                    <ServiceCard
                      item={item}
                      onOpenSpec={(svc) => setSelectedService(svc)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── 4. STATIONARY BOTTOM PROGRESS & NAVIGATION BAR (Visible across all 5 sets) ── */}
          <div className="mt-2.5 pt-2.5 border-t-2 border-[#FF5A00]/50 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-sm font-sans text-[#F7E4C8] shrink-0">
            {/* Scroll Indicator with Dynamic Progress Line */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="font-mono text-xs sm:text-sm text-[#FFF4E5] font-black whitespace-nowrap">
                Set {currentGroup} of {totalGroups}
              </span>

              {/* Progress Line */}
              <div className="flex-1 sm:w-44 h-2 bg-[#141414] border border-[#FF5A00]/60 rounded-full overflow-hidden">
                <div
                  ref={progressBarRef}
                  className="h-full bg-gradient-to-r from-[#FF5A00] to-[#FF8533] transition-[width] duration-75 ease-out rounded-full will-change-[width]"
                  style={{
                    width: "15%",
                  }}
                />
              </div>

              <span className="text-xs font-bold text-[#F7E4C8] hidden md:inline">
                Scroll to slide capabilities
              </span>
            </div>

            {/* Set Jump Dots & Controls */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#141414] px-2.5 py-1.5 rounded-full border-2 border-[#FF5A00]/75 shadow-xs">
                {Array.from({ length: totalGroups }).map((_, gi) => (
                  <button
                    key={gi}
                    onClick={() => goToGroup(gi)}
                    title={`Jump to Set ${gi + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      gi === currentGroup - 1
                        ? "w-6 bg-[#FF5A00]"
                        : "w-2 bg-[#FFF4E5]/40 hover:bg-[#FF5A00]/80"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToGroup(Math.max(0, currentGroup - 2))}
                  disabled={currentGroup <= 1}
                  title="Previous Set"
                  className="w-7 h-7 rounded-full bg-[#141414] border-2 border-[#FF5A00]/80 flex items-center justify-center text-[#FFF4E5] disabled:opacity-35 disabled:cursor-not-allowed hover:bg-[#FF5A00] hover:border-[#FFF4E5] transition-colors shadow-xs cursor-pointer text-sm font-black"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => goToGroup(Math.min(totalGroups - 1, currentGroup))}
                  disabled={currentGroup >= totalGroups}
                  title="Next Set"
                  className="w-7 h-7 rounded-full bg-[#141414] border-2 border-[#FF5A00]/80 flex items-center justify-center text-[#FFF4E5] disabled:opacity-35 disabled:cursor-not-allowed hover:bg-[#FF5A00] hover:border-[#FFF4E5] transition-colors shadow-xs cursor-pointer text-sm font-black"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specification Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-[250] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md transition-all animate-fadeIn"
          onClick={() => setSelectedService(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#141414] rounded-3xl border-2 border-[#FF5A00] p-6 sm:p-8 shadow-[0_25px_70px_-15px_rgba(255,90,0,0.45)] overflow-hidden transition-all"
          >
            {/* Top Close Button */}
            <button
              onClick={() => setSelectedService(null)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-[#090909] hover:bg-[#FF5A00] text-[#FFF4E5] flex items-center justify-center font-black text-base transition-colors cursor-pointer border-2 border-[#FF5A00]"
              aria-label="Close specification modal"
            >
              ✕
            </button>

            {/* Header Badge */}
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-[#FF5A00] text-[#FFF4E5] font-mono font-black text-xs border border-[#FFF4E5]">
                {"//"} {selectedService.number} {selectedService.categoryLabel}
              </span>
              <span className="text-sm font-mono font-bold text-[#F7E4C8]">
                ⚡ {selectedService.sla}
              </span>
            </div>

            {/* Title */}
            <h3 className="font-heading text-3xl sm:text-4xl font-black text-[#FFF4E5] mb-2 leading-tight">
              {selectedService.name}
            </h3>

            {/* Tech Stack Bar */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#090909] border-2 border-[#FF5A00]/75 text-sm font-mono text-[#FFF4E5] mb-4 font-bold">
              <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
              <span>{selectedService.techStack}</span>
            </div>

            {/* Description */}
            <p className="text-[#F7E4C8] text-base font-semibold leading-relaxed mb-6 font-sans">
              {selectedService.description}
            </p>

            {/* Deliverables Specification */}
            <div className="mb-6">
              <h4 className="text-sm font-sans uppercase font-black text-[#FFF4E5] tracking-wider mb-2.5">
                Exact Deliverables & Production Guarantees
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {selectedService.deliverables.map((deliv, di) => (
                  <div
                    key={di}
                    className="p-3.5 rounded-xl bg-[#090909] border-2 border-[#FF5A00]/70 flex flex-col justify-between"
                  >
                    <span className="text-[#FF5A00] font-black text-base mb-1">0{di + 1} ✓</span>
                    <span className="text-sm font-sans font-bold text-[#FFF4E5]">{deliv}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Metric Proof Badge */}
            <div className="p-4 rounded-2xl bg-[#090909] border-2 border-[#FF5A00] flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-sans text-[#F7E4C8] block font-bold">Verified Benchmark</span>
                <span className="text-lg font-black text-[#FFF4E5] font-sans">{selectedService.stat.value}</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-sans text-[#F7E4C8] block font-bold">Standard SLA</span>
                <span className="text-lg font-black text-[#FF5A00] font-mono">{selectedService.sla}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => handleAskAIAboutService(selectedService)}
                className="w-full sm:flex-1 py-3.5 px-5 rounded-full bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] hover:opacity-95 text-[#FFF4E5] border-2 border-[#FFF4E5] font-sans font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer hover:shadow-lg hover:scale-[1.01]"
              >
                <span>🎙️ Inquire via AI Assistant</span>
                <span>→</span>
              </button>

              <Link
                href={`/services/${selectedService.slug}`}
                onClick={() => setSelectedService(null)}
                className="w-full sm:w-auto py-3.5 px-6 rounded-full bg-[#141414] hover:bg-[#FF5A00] text-[#FFF4E5] font-sans font-black text-sm tracking-wider uppercase border-2 border-[#FF5A00]/80 text-center transition-colors shadow-xs"
              >
                Full Details
              </Link>

              <Link
                href="#contact"
                onClick={() => setSelectedService(null)}
                className="w-full sm:w-auto py-3.5 px-6 rounded-full bg-[#090909] hover:bg-[#FF5A00] text-[#FFF4E5] font-sans font-black text-sm tracking-wider uppercase border-2 border-[#FF5A00] text-center transition-colors shadow-xs"
              >
                Book Strategy Call
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
