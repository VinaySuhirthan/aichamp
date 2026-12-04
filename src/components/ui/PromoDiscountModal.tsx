"use client";

import React, { useState, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";

interface ShardConfig {
  id: number;
  clipPath: string;
  tx: number;
  ty: number;
  rot: number;
  scale: number;
  delay: number;
}

function buildShards(cols = 6, rows = 6): ShardConfig[] {
  // Deterministic pseudo-random helper for consistent, jagged glass shards
  const rand = (seed: number) => {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };

  // Build perturbed internal grid vertices so shards have organic angled edges
  const vx: number[][] = [];
  const vy: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    vx[r] = [];
    vy[r] = [];
    for (let c = 0; c <= cols; c++) {
      const baseX = (c / cols) * 100;
      const baseY = (r / rows) * 100;
      const jitterX =
        c === 0 || c === cols ? 0 : (rand(r * 31 + c * 17 + 1) - 0.5) * (100 / cols) * 0.45;
      const jitterY =
        r === 0 || r === rows ? 0 : (rand(r * 19 + c * 43 + 7) - 0.5) * (100 / rows) * 0.45;
      vx[r][c] = Number((baseX + jitterX).toFixed(2));
      vy[r][c] = Number((baseY + jitterY).toFixed(2));
    }
  }

  const shards: ShardConfig[] = [];
  let id = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p1 = `${vx[r][c]}% ${vy[r][c]}%`;
      const p2 = `${vx[r][c + 1]}% ${vy[r][c + 1]}%`;
      const p3 = `${vx[r + 1][c + 1]}% ${vy[r + 1][c + 1]}%`;
      const p4 = `${vx[r + 1][c]}% ${vy[r + 1][c]}%`;

      // Radial outward vector from center (0.5, 0.5) + gravity drop
      const cx = (c + 0.5) / cols - 0.5;
      const cy = (r + 0.5) / rows - 0.5;
      const spreadX = cx * 520 + (rand(id * 13 + 3) - 0.5) * 200;
      const spreadY = cy * 420 + 180 + rand(id * 29 + 5) * 180; // gravity pull
      const rot = (rand(id * 37 + 11) - 0.5) * 110;
      const scale = 0.6 + rand(id * 41 + 2) * 0.35;
      const delay = rand(id * 17 + 9) * 90;

      shards.push({
        id,
        clipPath: `polygon(${p1}, ${p2}, ${p3}, ${p4})`,
        tx: Math.round(spreadX),
        ty: Math.round(spreadY),
        rot: Math.round(rot),
        scale: Number(scale.toFixed(2)),
        delay: Math.round(delay),
      });
      id++;
    }
  }

  return shards;
}

function PromoCardContent({
  onDismiss,
  interactive,
}: {
  onDismiss?: () => void;
  interactive: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/[0.07] backdrop-blur-2xl p-7 sm:p-10 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_32px_90px_rgba(0,0,0,0.8)]">
      {/* Subtle glass specular & brand-orange ambient sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[#FF5A00]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-[#FFF4E5]/10 blur-3xl"
      />

      <div className="relative z-10">
        {/* Top Glass Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/[0.08] backdrop-blur-md text-[#FFF4E5] text-[11px] font-mono font-bold uppercase tracking-[0.18em] mb-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
          <span className="w-2 h-2 rounded-full bg-[#FF5A00] shadow-[0_0_10px_#FF5A00]" />
          <span>Priority Launch Offer</span>
        </div>

        {/* Headline */}
        <h2 className="font-heading text-2xl sm:text-4xl font-black text-[#FFF4E5] tracking-tight leading-[1.15] mb-3">
          Exclusive Launch Discount for Our{" "}
          <span className="bg-gradient-to-r from-[#FF5A00] via-[#FF8533] to-[#FFF4E5] bg-clip-text text-transparent">
            First 3 Clients
          </span>
        </h2>

        {/* Divider */}
        <div className="w-14 h-0.5 mx-auto my-4 bg-gradient-to-r from-transparent via-[#FF5A00]/80 to-transparent" />

        {/* Message */}
        <p className="text-sm sm:text-base text-[#F7E4C8]/95 font-medium leading-relaxed max-w-md mx-auto mb-7">
          Reserve any <strong className="text-[#FFF4E5] font-bold">AI Biz Champ</strong> service
          today and receive a special introductory rate reserved strictly for our first three
          customers.
        </p>

        {/* Single Dismiss Button */}
        <button
          type="button"
          onClick={interactive ? onDismiss : undefined}
          tabIndex={interactive ? 0 : -1}
          className="px-10 py-3 rounded-full bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] border border-white/35 font-bold text-sm sm:text-base tracking-wide shadow-[0_10px_30px_rgba(255,90,0,0.45),inset_0_1px_0_rgba(255,255,255,0.3)] hover:scale-[1.03] hover:shadow-[0_14px_36px_rgba(255,90,0,0.6)] active:scale-95 transition-all cursor-pointer"
        >
          okay
        </button>
      </div>
    </div>
  );
}

export default function PromoDiscountModal() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"open" | "shattering" | "scatter" | "gone">("open");
  const shards = useMemo(() => buildShards(6, 6), []);

  // Trigger scatter on the next animation frame after switching to "shattering"
  useEffect(() => {
    if (phase !== "shattering") return;

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase("scatter");
      });
    });

    const timer = setTimeout(() => {
      setPhase("gone");
    }, 840);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [phase]);

  // Do not block the admin route or keep anything in the DOM once dismissed
  if (pathname?.startsWith("/admin") || phase === "gone") {
    return null;
  }

  const handleOkieee = () => {
    if (phase !== "open") return;
    setPhase("shattering");
  };

  const isAnimatingOut = phase === "shattering" || phase === "scatter";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Special discount for the first 3 customers"
      className={`fixed inset-0 z-[300] flex items-center justify-center p-4 transition-opacity duration-700 ${
        phase === "scatter" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Dimmed & blurred backdrop */}
      <div
        className={`absolute inset-0 bg-black/75 backdrop-blur-md transition-opacity duration-700 ${
          phase === "scatter" ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Centered Popup Container */}
      <div className="relative z-10 w-full max-w-lg">
        {/* Solid Interactive Modal (visible before shatter) */}
        {!isAnimatingOut && (
          <PromoCardContent onDismiss={handleOkieee} interactive />
        )}

        {/* Shatter & Scatter Shard Layer */}
        {isAnimatingOut && (
          <div className="relative w-full" aria-hidden="true">
            {/* Invisible spacer to preserve exact box dimensions during scatter */}
            <div className="opacity-0 pointer-events-none">
              <PromoCardContent interactive={false} />
            </div>

            {shards.map((shard) => (
              <div
                key={shard.id}
                className="absolute inset-0 pointer-events-none will-change-transform"
                style={{
                  clipPath: shard.clipPath,
                  transform:
                    phase === "scatter"
                      ? `translate3d(${shard.tx}px, ${shard.ty}px, 0) rotate(${shard.rot}deg) scale(${shard.scale})`
                      : "translate3d(0, 0, 0) rotate(0deg) scale(1)",
                  opacity: phase === "scatter" ? 0 : 1,
                  transition: `transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${shard.delay}ms, opacity 720ms ease-out ${shard.delay}ms`,
                }}
              >
                <PromoCardContent interactive={false} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
