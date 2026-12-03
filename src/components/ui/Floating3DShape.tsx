"use client";

import React from "react";

export interface Floating3DShapeProps {
  variant?: "sphere" | "blob" | "ellipsoid" | "pill";
  theme?: "cyan" | "lavender" | "rose" | "ice" | "mint";
  size?: number; // width in px
  path?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  delay?: number; // delay in seconds (supports negative values like -8s)
  className?: string;
  style?: React.CSSProperties;
}

export default function Floating3DShape({
  variant = "sphere",
  theme = "cyan",
  size = 140,
  path,
  delay = 0,
  className = "",
  style = {},
}: Floating3DShapeProps) {
  // Theme gradients & shadows matching Fanta Orange (#FF5A00), Premium Black (#090909) & Vanilla Cream (#FFF4E5)
  const themeStyles = {
    cyan: {
      gradient:
        "radial-gradient(circle at 35% 28%, rgba(255, 133, 51, 0.95) 0%, rgba(255, 90, 0, 0.8) 28%, rgba(224, 78, 0, 0.55) 55%, rgba(18, 18, 18, 0.72) 85%, rgba(9, 9, 9, 0.9) 100%)",
      shadow:
        "inset -10px -10px 22px rgba(9, 9, 9, 0.65), inset 8px 8px 18px rgba(255, 244, 229, 0.45), inset -2px -2px 6px rgba(255, 90, 0, 0.45), 0 20px 38px -10px rgba(255, 90, 0, 0.4), 0 8px 18px -4px rgba(255, 133, 51, 0.25)",
      border: "1.5px solid rgba(255, 90, 0, 0.8)",
      glow: "rgba(255, 90, 0, 0.45)",
    },
    lavender: {
      gradient:
        "radial-gradient(circle at 35% 28%, rgba(255, 244, 229, 0.96) 0%, rgba(255, 133, 51, 0.65) 28%, rgba(255, 90, 0, 0.42) 55%, rgba(18, 18, 18, 0.7) 85%, rgba(9, 9, 9, 0.88) 100%)",
      shadow:
        "inset -10px -10px 22px rgba(9, 9, 9, 0.6), inset 8px 8px 18px rgba(255, 244, 229, 0.68), inset -2px -2px 6px rgba(255, 90, 0, 0.35), 0 20px 38px -10px rgba(255, 90, 0, 0.3), 0 8px 18px -4px rgba(255, 244, 229, 0.2)",
      border: "1.5px solid rgba(255, 244, 229, 0.7)",
      glow: "rgba(255, 90, 0, 0.35)",
    },
    rose: {
      gradient:
        "radial-gradient(circle at 35% 28%, rgba(255, 90, 0, 0.92) 0%, rgba(255, 122, 46, 0.7) 28%, rgba(24, 24, 24, 0.65) 60%, rgba(9, 9, 9, 0.9) 100%)",
      shadow:
        "inset -10px -10px 22px rgba(9, 9, 9, 0.62), inset 8px 8px 18px rgba(255, 133, 51, 0.55), inset -2px -2px 6px rgba(255, 90, 0, 0.35), 0 20px 38px -10px rgba(255, 90, 0, 0.35), 0 8px 18px -4px rgba(255, 90, 0, 0.2)",
      border: "1.5px solid rgba(255, 90, 0, 0.75)",
      glow: "rgba(255, 90, 0, 0.4)",
    },
    ice: {
      gradient:
        "radial-gradient(circle at 35% 28%, rgba(255, 244, 229, 0.98) 0%, rgba(255, 133, 51, 0.55) 28%, rgba(255, 90, 0, 0.35) 55%, rgba(20, 20, 20, 0.75) 85%, rgba(9, 9, 9, 0.9) 100%)",
      shadow:
        "inset -10px -10px 22px rgba(9, 9, 9, 0.58), inset 8px 8px 18px rgba(255, 244, 229, 0.68), inset -2px -2px 6px rgba(255, 90, 0, 0.3), 0 20px 38px -10px rgba(255, 90, 0, 0.28), 0 8px 18px -4px rgba(255, 244, 229, 0.16)",
      border: "1.5px solid rgba(255, 244, 229, 0.6)",
      glow: "rgba(255, 90, 0, 0.3)",
    },
    mint: {
      gradient:
        "radial-gradient(circle at 35% 28%, rgba(255, 133, 51, 0.95) 0%, rgba(255, 90, 0, 0.75) 28%, rgba(20, 20, 20, 0.65) 60%, rgba(9, 9, 9, 0.88) 100%)",
      shadow:
        "inset -10px -10px 22px rgba(9, 9, 9, 0.62), inset 8px 8px 18px rgba(255, 244, 229, 0.52), inset -2px -2px 6px rgba(255, 90, 0, 0.35), 0 20px 38px -10px rgba(255, 90, 0, 0.38), 0 8px 18px -4px rgba(255, 133, 51, 0.2)",
      border: "1.5px solid rgba(255, 90, 0, 0.75)",
      glow: "rgba(255, 90, 0, 0.38)",
    },
  }[theme];

  // Determine path: if not explicitly specified, auto-pick based on left vs right positioning in className
  let chosenPath = path;
  if (!chosenPath) {
    if (className.includes("-right") || className.includes("right-")) {
      chosenPath = 5; // Default right path
    } else {
      chosenPath = 1; // Default left path
    }
  }

  const pathClassMap: Record<number, string> = {
    1: "animate-border-drift-left-1",
    2: "animate-border-drift-left-2",
    3: "animate-border-drift-left-3",
    4: "animate-border-drift-left-4",
    5: "animate-border-drift-right-1",
    6: "animate-border-drift-right-2",
    7: "animate-border-drift-right-3",
    8: "animate-border-drift-right-4",
  };

  const animClass = pathClassMap[chosenPath] || "animate-border-drift-left-1";

  const isBlob = variant === "blob";
  const isEllipsoid = variant === "ellipsoid";
  const isPill = variant === "pill";

  const height = isEllipsoid ? Math.round(size * 0.72) : isPill ? Math.round(size * 1.35) : size;

  return (
    <div
      className={`pointer-events-none select-none z-0 absolute ${animClass} ${className}`}
      style={{
        width: `${size}px`,
        height: `${height}px`,
        animationDelay: delay !== 0 ? `${delay}s` : undefined,
        contain: "paint layout",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transformStyle: "preserve-3d",
        ...style,
      }}
      aria-hidden="true"
    >
      <div
        className={`relative w-full h-full ${isBlob ? "animate-blob-morph" : ""
          }`}
        style={{
          background: themeStyles.gradient,
          boxShadow: themeStyles.shadow,
          border: themeStyles.border,
          borderRadius: isBlob
            ? "60% 40% 30% 70% / 60% 30% 70% 40%"
            : isEllipsoid
              ? "50%"
              : isPill
                ? "9999px"
                : "50%",
        }}
      >
        {/* Primary Specular Glint Oval */}
        <div
          className="absolute rounded-full"
          style={{
            top: "14%",
            left: "18%",
            width: "36%",
            height: "22%",
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0) 100%)",
            transform: "rotate(-30deg)",
            filter: "blur(0.8px)",
          }}
        />

        {/* Secondary Delicate Micro-Highlight Dot */}
        <div
          className="absolute rounded-full"
          style={{
            top: "28%",
            left: "14%",
            width: "8%",
            height: "8%",
            background: "rgba(255, 255, 255, 0.92)",
            filter: "blur(0.5px)",
          }}
        />

        {/* Subtle Ambient Back-Glow */}
        <div
          className="absolute -inset-4 rounded-full pointer-events-none -z-10"
          style={{
            background: `radial-gradient(circle, ${themeStyles.glow} 0%, transparent 70%)`,
            filter: "blur(22px)",
          }}
        />
      </div>
    </div>
  );
}
