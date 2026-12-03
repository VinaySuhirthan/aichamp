"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import Image from "next/image";
import Floating3DShape from "@/components/ui/Floating3DShape";

gsap.registerPlugin(ScrollTrigger);

export interface ServiceItem {
  id: number;
  number: string;
  name: string;
  category: "tech" | "video" | "publishing" | "visual";
  categoryLabel: string;
  tag: string;
  techStack: string;
  description: string;
  deliverables: string[];
  stat: { label: string; value: string };
  sla: string;
  imageSrc: string;
}

export const allServices: ServiceItem[] = [
  {
    id: 1,
    number: "01",
    name: "Poster Design",
    category: "visual",
    categoryLabel: "Brand & Visual",
    tag: "Generative Art",
    techStack: "Midjourney v6.1 • Vector • Print 300DPI",
    description: "Striking promotional, campaign, and event poster visuals crafted with AI-assisted composition, Swiss typography, and high-resolution print precision.",
    deliverables: ["Vector & CMYK Print 300DPI", "Custom AI Art Direction", "Full Commercial & Resale Rights"],
    stat: { label: "Resolution", value: "8K Ultra-HD" },
    sla: "24-48h Delivery",
    imageSrc: "/images/services/poster-design.jpeg",
  },
  {
    id: 2,
    number: "02",
    name: "Short Video Creation",
    category: "video",
    categoryLabel: "Video & AI Film",
    tag: "High Retention",
    techStack: "Runway Gen-3 • Premiere • Motion FX",
    description: "Concise, high-retention short-form videos engineered with crisp storytelling, visual hooks, and dynamic pacing for maximum viewer completion.",
    deliverables: ["Algorithmic 3s Hook Engine", "Kinetic Captions & Sound FX", "Full Commercial Music Licensing"],
    stat: { label: "Retention Rate", value: "+84% Benchmark" },
    sla: "3-5 Days Sprint",
    imageSrc: "/images/services/short-video-reels.jpeg",
  },
  {
    id: 3,
    number: "03",
    name: "Social Media Reels Creation",
    category: "video",
    categoryLabel: "Video & AI Film",
    tag: "Viral Reach",
    techStack: "9:16 Vertical • Trend Audio • Motion Graphics",
    description: "Scroll-stopping vertical Reels built for Instagram, YouTube Shorts, and social feeds with trend-aware transitions and rhythmic visual pacing.",
    deliverables: ["9:16 Platform-Native Cuts", "Custom Viral Hook Scripting", "Dynamic Kinetic Subtitles"],
    stat: { label: "Engagement Boost", value: "3x Organic Reach" },
    sla: "10-20 Reels / Sprint",
    imageSrc: "/images/services/short-video-reels.jpeg",
  },
  {
    id: 4,
    number: "04",
    name: "Website Design & Development",
    category: "tech",
    categoryLabel: "Web, Apps & AI",
    tag: "Enterprise",
    techStack: "Next.js 16 • React 19 • Tailwind • Supabase",
    description: "Ultra-fast, high-converting websites engineered for brands, creators, and businesses with responsive layouts and sub-second performance.",
    deliverables: ["Lighthouse 100/100 Performance", "Custom Responsive Architecture", "Integrated Lead Capture & Analytics"],
    stat: { label: "Performance", value: "100/100 Lighthouse" },
    sla: "1-2 Weeks Launch",
    imageSrc: "/images/services/website-design.jpeg",
  },
  {
    id: 5,
    number: "05",
    name: "Blog Creation & Maintenance",
    category: "publishing",
    categoryLabel: "Content, Music & Research",
    tag: "Editorial Growth",
    techStack: "Editorial AI • SEO Structure • CMS Publishing",
    description: "Consistent, authoritative blog creation, editorial formatting, and ongoing content maintenance tailored to educate readers and build trust.",
    deliverables: ["Research-Backed Longform Articles", "Structured Formatting & Visuals", "Ongoing Editorial Maintenance"],
    stat: { label: "Cadence", value: "Weekly / Monthly" },
    sla: "48-72h Turnaround",
    imageSrc: "/images/services/ai-seo-growth.jpeg",
  },
  {
    id: 6,
    number: "06",
    name: "Chatbot Creation & Integration",
    category: "tech",
    categoryLabel: "Web, Apps & AI",
    tag: "Autonomous",
    techStack: "RAG • Vector Database • WhatsApp API • OpenAI",
    description: "Domain-adapted conversational chatbots wired seamlessly into your website, WhatsApp Business, and customer support workflows.",
    deliverables: ["Zero-Hallucination RAG Pipeline", "Web & WhatsApp Integration", "Automated Lead Capture & Routing"],
    stat: { label: "Response Latency", value: "< 240ms Response" },
    sla: "48h Deployment",
    imageSrc: "/images/services/chatbot-creation.jpeg",
  },
  {
    id: 7,
    number: "07",
    name: "AI Agent Development & Integration",
    category: "tech",
    categoryLabel: "Web, Apps & AI",
    tag: "Cognitive Mesh",
    techStack: "LangChain • Tool Calling • Cognitive Automations",
    description: "Self-governing cognitive AI agent systems capable of multi-step task execution, automated workflows, and tool orchestration.",
    deliverables: ["Autonomous Multi-Step Logic", "Custom API & Tool Bridges", "Human-in-the-Loop Safeguards"],
    stat: { label: "Architecture", value: "Multi-Agent Mesh" },
    sla: "1-3 Weeks Custom",
    imageSrc: "/images/services/ai-agent-development.jpeg",
  },
  {
    id: 8,
    number: "08",
    name: "AI Avatar Creation",
    category: "video",
    categoryLabel: "Video & AI Film",
    tag: "Photoreal",
    techStack: "Neural Dubbing • Lip-Sync • 40+ Languages",
    description: "Photorealistic AI presenters and digital spokespersons delivering studio-grade video content at scale without recurring filming costs.",
    deliverables: ["Photorealistic Facial Lip-Sync", "40+ Languages Native Audio Clone", "Consistent Brand Spokesperson Token"],
    stat: { label: "Voice Cloning", value: "99.4% Fidelity" },
    sla: "24h Video Delivery",
    imageSrc: "/images/services/ai-avatar-creation.jpeg",
  },
  {
    id: 9,
    number: "09",
    name: "E-book Creation, Publishing & Selling",
    category: "publishing",
    categoryLabel: "Content, Music & Research",
    tag: "Revenue Engine",
    techStack: "Editorial AI • InDesign • Amazon KDP • EPUB",
    description: "End-to-end digital book production: manuscript structuring, interior typography, vector covers, and global sales setup on Amazon KDP & Apple Books.",
    deliverables: ["Amazon KDP Ready EPUB & PDF", "Vector Cover & Interior Typesetting", "Automated Funnel & Royalties Setup"],
    stat: { label: "Distribution", value: "Amazon, Apple & Kobo" },
    sla: "5-7 Days Turnkey",
    imageSrc: "/images/services/ebook-publishing-studio.jpeg",
  },
  {
    id: 10,
    number: "10",
    name: "Personal Branding",
    category: "visual",
    categoryLabel: "Brand & Visual",
    tag: "Executive",
    techStack: "Identity System • LinkedIn Suite • Bio Assets",
    description: "Transform professional and academic expertise into a commanding digital identity with custom brand tokens, bio kits, and thought-leadership assets.",
    deliverables: ["Executive Presence Kit", "LinkedIn Authority Templates", "Signature Visual Identity System"],
    stat: { label: "Positioning", value: "Top 1% Authority" },
    sla: "Full Kit in 7 Days",
    imageSrc: "/images/services/personal-branding.jpeg",
  },
  {
    id: 11,
    number: "11",
    name: "UGC Video Creation",
    category: "video",
    categoryLabel: "Video & AI Film",
    tag: "Authentic Trust",
    techStack: "Creator-Style AI • Natural Voice • Product Storytelling",
    description: "Authentic user-generated style videos crafted to build instant social proof, showcase products naturally, and convert viewers into buyers.",
    deliverables: ["Native Creator-Style Scripting", "Authentic Testimonial Pacing", "Multi-Ratio Ad Exports"],
    stat: { label: "Trust Lift", value: "+68% Conversion" },
    sla: "3-5 Days Delivery",
    imageSrc: "/images/services/youtube-video-growth.jpeg",
  },
  {
    id: 12,
    number: "12",
    name: "Ad Video Creation",
    category: "video",
    categoryLabel: "Video & AI Film",
    tag: "High Conversion",
    techStack: "Commercial AI • Direct Response • Motion Design",
    description: "Performance-driven advertisement videos engineered for paid campaigns across Meta, YouTube, and LinkedIn with clear calls to action.",
    deliverables: ["3-Hook A/B Ad Variations", "Product Showcase Motion Graphics", "Conversion-Focused CTA Framing"],
    stat: { label: "Ad Performance", value: "High ROAS Ready" },
    sla: "3-5 Days Delivery",
    imageSrc: "/images/services/youtube-video-growth.jpeg",
  },
  {
    id: 13,
    number: "13",
    name: "Logo Designing",
    category: "visual",
    categoryLabel: "Brand & Visual",
    tag: "Vector Precision",
    techStack: "Geometric Grids • SVG Matrix • Style Guide",
    description: "Mathematically proportioned startup logos and brand marks designed for crisp, clean scaling from mobile favicons to physical signage.",
    deliverables: ["Golden Ratio Geometric Grid", "Universal SVG / EPS / PDF Export", "Complete Brand Color Guidelines"],
    stat: { label: "Scalability", value: "Vector Infinite" },
    sla: "48-72h 3 Concepts",
    imageSrc: "/images/services/logo-design.jpeg",
  },
  {
    id: 14,
    number: "14",
    name: "Personalized Music (with Poem Creation & Distribution)",
    category: "publishing",
    categoryLabel: "Content, Music & Research",
    tag: "Original Audio",
    techStack: "AI Composition • Lyric & Poem Craft • Global Distribution",
    description: "Custom original music tracks paired with heartfelt personalized poem writing and multi-platform audio distribution for brands, creators, and milestones.",
    deliverables: ["Custom Poem & Lyric Writing", "Studio-Mastered Original Track", "Spotify / Apple Distribution Setup"],
    stat: { label: "Rights", value: "100% Custom Master" },
    sla: "3-5 Days Delivery",
    imageSrc: "/images/services/ai-avatar-creation.jpeg",
  },
  {
    id: 15,
    number: "15",
    name: "Research Paper Writing & Assistance",
    category: "publishing",
    categoryLabel: "Content, Music & Research",
    tag: "Doctoral Review",
    techStack: "Doctoral Review • Scopus / IEEE • LaTeX",
    description: "Scholarly methodology guidance, peer-review preparation, and technical paper structuring supervised by Dr. G. Nalinipriya, Professor & PhD Advisor.",
    deliverables: ["IEEE / Scopus Journal Targeting", "Mathematical LaTeX Typesetting", "Faculty Peer-Review Rubric"],
    stat: { label: "Supervision", value: "PhD Professor Advisor" },
    sla: "Doctoral Consultation",
    imageSrc: "/images/services/research-paper.jpeg",
  },
  {
    id: 16,
    number: "16",
    name: "Custom ChatGPT Creation",
    category: "tech",
    categoryLabel: "Web, Apps & AI",
    tag: "Tailored GPT",
    techStack: "Custom GPTs • Knowledge Files • Action APIs",
    description: "Bespoke Custom GPT assistants trained on your SOPs, brand voice, and private datasets with custom actions for instant team productivity.",
    deliverables: ["Custom System Instructions & Tone", "Private Knowledge Base Integration", "API Actions & Workflow Triggers"],
    stat: { label: "Efficiency", value: "10x Team Output" },
    sla: "48-72h Delivery",
    imageSrc: "/images/services/chatbot-creation.jpeg",
  },
  {
    id: 17,
    number: "17",
    name: "Digital Store",
    category: "tech",
    categoryLabel: "Web, Apps & AI",
    tag: "E-Commerce",
    techStack: "Digital Storefront • Instant Checkout • Automated Delivery",
    description: "Complete online digital product storefronts built to sell e-books, templates, prompts, and downloadable assets with automated fulfillment.",
    deliverables: ["High-Converting Product Pages", "Secure Payment Gateway Setup", "Automated File Fulfillment"],
    stat: { label: "Checkout", value: "24/7 Automated" },
    sla: "5-7 Days Launch",
    imageSrc: "/images/services/ebook-global-publishing.jpeg",
  },
  {
    id: 18,
    number: "18",
    name: "AI Film Making",
    category: "video",
    categoryLabel: "Video & AI Film",
    tag: "Cinematic AI",
    techStack: "Sora / Runway Gen-3 • Cinematic Lighting • Sound Design",
    description: "End-to-end AI cinema production combining consistent character direction, dramatic visual scenes, voice acting, and theatrical audio mastering.",
    deliverables: ["Storyboard & Visual Continuity", "4K Cinematic Scene Generation", "Orchestral Score & Sound Mix"],
    stat: { label: "Quality", value: "Cinema-Grade 4K" },
    sla: "1-2 Weeks Production",
    imageSrc: "/images/services/short-video-reels.jpeg",
  },
  {
    id: 19,
    number: "19",
    name: "Mobile App",
    category: "tech",
    categoryLabel: "Web, Apps & AI",
    tag: "iOS & Android",
    techStack: "React Native • Cross-Platform • AI API Integration",
    description: "Sleek, responsive cross-platform mobile applications for iOS and Android powered by clean UX and integrated AI features.",
    deliverables: ["iOS & Android Ready Builds", "Intuitive Mobile UI/UX System", "Cloud Backend & AI Sync"],
    stat: { label: "Platforms", value: "iOS + Android" },
    sla: "Milestone Delivery",
    imageSrc: "/images/services/short-video-reels.jpeg",
  },
  {
    id: 20,
    number: "20",
    name: "Newsletter Making",
    category: "publishing",
    categoryLabel: "Content, Music & Research",
    tag: "Audience Engine",
    techStack: "Substack / Beehiiv • Editorial AI • HTML Templates",
    description: "Compelling, consistently designed email newsletters crafted to nurture subscribers, highlight updates, and drive repeat reader engagement.",
    deliverables: ["Custom Branded Issue Template", "Curated Copy & Hook Subject Lines", "Automated List Segmentation Setup"],
    stat: { label: "Readability", value: "High Open-Rate Design" },
    sla: "48h Per Issue",
    imageSrc: "/images/services/ai-seo-growth.jpeg",
  },
];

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
            alt={item.name}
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
