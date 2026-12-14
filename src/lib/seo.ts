// Central SEO & Brand Configuration for AI Biz Champ
// All URLs, metadata defaults, and structured data entities read from here.

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://aibizchamp.com";
export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

// TODO: Replace placeholder social URLs with your verified profile URLs.
// Placeholders are automatically filtered out of JSON-LD sameAs until replaced.
const SOCIAL_LINKS = {
  instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "", // TODO: Add Instagram URL
  youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "",     // TODO: Add YouTube URL
  linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || "",   // TODO: Add LinkedIn URL
  twitter: process.env.NEXT_PUBLIC_SOCIAL_TWITTER || "",     // TODO: Add X / Twitter URL
};

export const seoConfig = {
  siteUrl: SITE_URL,
  brandName: "AI Biz Champ",
  alternateNames: [
    "AIBizChamp",
    "AI Biz Champ",
    "AI Biz Champion",
    "aibizchamp.com",
    "ai bizchamp",
  ],
  tagline: "Because Quality Matters",
  defaultTitle: "AI Biz Champ (AIBizChamp) – AI Design, Video, Web & Agent Services | aibizchamp.com",
  titleTemplate: "%s | AI Biz Champ",
  defaultDescription:
    "AI Biz Champ (AIBizChamp) delivers 21 AI-powered services—poster & logo design, AI video, YouTube growth, websites, AI SEO, chatbots, AI agents, workshops, and research assistance—led by Dr. G. Nalinipriya.",
  keywords: [
    "AI Biz Champ",
    "AIBizChamp",
    "AI Biz Champion",
    "aibizchamp.com",
    "AI Biz Champ services",
    "AI digital agency India",
    "AI agent development India",
    "AI video creation agency",
    "chatbot development company",
    "website design and development",
    "Dr. G. Nalinipriya",
  ],
  email: "aibusinesschampions@gmail.com",
  phone: "+91 99949 65489",
  whatsapp: "919994965489",
  logoPath: "/images/ai-champ-top-logo.png",
  // Note: Dynamic /opengraph-image route will be served once Step 4 adds app/opengraph-image.tsx
  ogImagePath: "/opengraph-image",
  locale: "en_IN",
  language: "en",
  areaServed: ["India", "Worldwide"],
  founder: {
    name: "Dr. G. Nalinipriya",
    jobTitle: "Founder and AI Consultant",
    description:
      "Professor in Information Technology, PhD Supervisor, and AI & Machine Learning Specialist with 30+ years of experience across academia, research, and industry.",
  },
  social: SOCIAL_LINKS,
  sameAs: Object.values(SOCIAL_LINKS).filter((url) => url.startsWith("http")),
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    bing: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || undefined,
  },
  gaId: process.env.NEXT_PUBLIC_GA_ID || undefined,
} as const;
