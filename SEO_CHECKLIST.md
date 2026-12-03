# AI Biz Champ — Technical SEO Checklist & Handoff

Canonical Domain: `https://aibizchamp.com`  
Brand Variants: `AI Biz Champ`, `AIBizChamp`, `AI Biz Champion`, `aibizchamp.com`  
Business Model: Online digital services agency serving **India** and **Worldwide** (no physical street address / no `LocalBusiness` schema).

---

## 1. What Was Implemented

### Global SEO Foundation
- **Central SEO Config** (`src/lib/seo.ts`): Single source of truth for `NEXT_PUBLIC_SITE_URL` (default `https://aibizchamp.com`), brand names, default metadata, keywords, contact info, `areaServed`, founder details, and verification/GA4 env vars.
- **Root Layout Metadata** (`src/app/layout.tsx`): `metadataBase`, `title.template` (`"%s | AI Biz Champ"`), `description`, `applicationName`, `authors`, `creator`, `publisher`, `keywords`, `alternates.canonical`, `formatDetection`, `robots` (`max-image-preview: large`, `max-snippet: -1`), `manifest: "/manifest.webmanifest"`, `viewport` (`themeColor: "#FF5A00"`), OpenGraph/Twitter defaults, and Google/Bing verification tags.
- **Safe JSON-LD Component** (`src/components/seo/JsonLd.tsx`): Reusable `<JsonLd />` component escaping `<` to `\u003c`.
- **Environment Example** (`.env.example`): Added `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`.

### Brand Entity & Pages
- **Homepage** (`src/app/page.tsx`, `src/components/sections/Hero.tsx`): `Organization` (with `alternateName`, `areaServed: India & Worldwide`, `contactPoint`, `founder`) + `WebSite` JSON-LD, and brand-inclusive `<h1>`.
- **About Page** (`src/app/about/page.tsx`): Dedicated `/about` entity page with Dr. G. Nalinipriya's verified credentials, mission, India-wide/global model, `AboutPage` + `BreadcrumbList` JSON-LD.

### All 20 Indexable Service Pages
- **Single Source of Truth** (`src/data/services.ts`, `src/data/service-types.ts`, `src/data/services-part1.ts`, `src/data/services-part2.ts`): Typed catalog for all 20 services; `Services.tsx` reads from it and `content.ts` duplication was removed.
- **Services Hub** (`src/app/services/page.tsx`): `/services` directory with `ItemList` + `BreadcrumbList` JSON-LD and internal links to all 20 services.
- **Per-Service Pages** (`src/app/services/[slug]/page.tsx`): Statically generated (`generateStaticParams`), unique `generateMetadata` (`title <= 60 chars`, `description 140-160 chars`, canonical, OG/Twitter), single `<h1>`, structured `H2`/`H3` sections, deliverables, process, pricing approach, 5 visible FAQs, related services links, breadcrumbs UI, and `Service` + `FAQPage` + `BreadcrumbList` JSON-LD.

### Technical SEO & Performance
- **Sitemap** (`src/app/sitemap.ts`): Includes `/`, `/about`, `/services`, all 20 indexable `/services/[slug]` pages, and legal pages.
- **Robots** (`src/app/robots.ts`): Disallows `/api/`, explicitly allows `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`, and `Applebot-Extended`, and links to `https://aibizchamp.com/sitemap.xml`.
- **Redirects & Security/Cache Headers** (`next.config.ts`): `www.aibizchamp.com` → `https://aibizchamp.com` 301 redirect, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, and `immutable` cache headers for `/images/*`.
- **Dynamic OG Images** (`src/app/opengraph-image.tsx` & `src/app/services/[slug]/opengraph-image.tsx`): 1200×630 PNG OG images for the site and every service.
- **Favicons & Manifest** (`src/app/favicon.ico`, `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/manifest.ts`).
- **Error Pages** (`src/app/not-found.tsx` with `noindex`, `src/app/error.tsx`).
- **AI Crawler Summaries** (`public/llms.txt`, `public/llms-full.txt`).

### Analytics & Blog
- **GA4 & Event Tracking** (`src/components/seo/GoogleAnalytics.tsx`, `src/lib/analytics.ts`): Loaded via `next/script` (`afterInteractive`) only when `NEXT_PUBLIC_GA_ID` is set; tracks Hero CTA clicks and Contact form submissions.
- **Blog Starter** (`src/data/blog.ts`, `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`): 3 starter guides with `Article` + `BreadcrumbList` JSON-LD and internal links to services.
- **Footer Links** (`src/components/layout/Footer.tsx`): Added links to `/about`, `/services`, and `/blog`.

---

## 2. All 20 Service Slugs
1. `/services/poster-design`
2. `/services/short-video-creation`
3. `/services/social-media-reels` *(shares image)*
4. `/services/website-design-development`
5. `/services/blog-creation-maintenance`
6. `/services/ai-chatbot-development`
7. `/services/ai-agent-development`
8. `/services/ai-avatar-creation`
9. `/services/ebook-publishing`
10. `/services/personal-branding`
11. `/services/ugc-video-creation`
12. `/services/ad-video-creation` *(shares image)*
13. `/services/logo-design`
14. `/services/personalized-music-poem` *(shares image)*
15. `/services/research-paper-assistance`
16. `/services/custom-chatgpt-creation` *(shares image)*
17. `/services/digital-store-setup`
18. `/services/ai-film-making` *(shares image)*
19. `/services/mobile-app-development` *(shares image)*
20. `/services/newsletter-making` *(shares image)*

---

## 3. TODO Placeholders You Must Fill

1. **Social Profile URLs** (in `src/content/content.ts` & `src/lib/seo.ts` / env vars `NEXT_PUBLIC_SOCIAL_INSTAGRAM`, `NEXT_PUBLIC_SOCIAL_YOUTUBE`, `NEXT_PUBLIC_SOCIAL_LINKEDIN`, `NEXT_PUBLIC_SOCIAL_TWITTER`):
   - Currently empty/placeholder; filtered out of JSON-LD `sameAs` until real URLs are added.
2. **Environment Variables** (in `.env.local` / Vercel):
   - `NEXT_PUBLIC_SITE_URL=https://aibizchamp.com`
   - `NEXT_PUBLIC_GA_ID` (your Google Analytics 4 Measurement ID, e.g. `G-XXXXXXXXXX`)
   - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (Search Console HTML tag token)
   - `NEXT_PUBLIC_BING_SITE_VERIFICATION` (Bing Webmaster `msvalidate.01` token)
3. **Replacement Service Images** (currently sharing 13 images across 20 services):
   - `short-video-reels.jpeg` is shared by: `short-video-creation`, `social-media-reels`, `ai-film-making`, `mobile-app-development`
   - `youtube-video-growth.jpeg` is shared by: `ugc-video-creation`, `ad-video-creation`
   - `chatbot-creation.jpeg` is shared by: `ai-chatbot-development`, `custom-chatgpt-creation`
   - `ai-avatar-creation.jpeg` is shared by: `ai-avatar-creation`, `personalized-music-poem`
   - `ai-seo-growth.jpeg` is shared by: `blog-creation-maintenance`, `newsletter-making`
   - Supply distinct photos for the shared ones and update `imageSrc` in `src/data/services-part1.ts` / `services-part2.ts`.
4. **Pricing Tiers**: Each service's `pricingApproach` has a `TODO` if you want to publish exact package rates.
5. **Physical Office Address (Optional)**: If you later open an office, add `PostalAddress` / `ProfessionalService` in `src/app/page.tsx` (`TODO` comment is already in place).

---

## 4. Pages Currently Set to `noindex`
- `/blog` (`src/app/blog/page.tsx`) — until starter posts are reviewed
- `/blog/chatbot-vs-ai-agent-for-small-business`
- `/blog/short-videos-vs-reels-vs-ugc-for-growth`
- `/blog/preparing-research-papers-for-ieee-and-scopus`
  - To make a post indexable, set `indexable: true` in `src/data/blog.ts` (and `index: true` in `src/app/blog/page.tsx`), then add blog URLs to `src/app/sitemap.ts`.
- `/not-found` (`src/app/not-found.tsx`) — intentionally `noindex`.

---

## 5. Manual Off-Site Steps After Deployment
1. **Google Search Console**: Add `https://aibizchamp.com` (Domain property via DNS TXT or URL-prefix via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`), then submit `https://aibizchamp.com/sitemap.xml`.
2. **Bing Webmaster Tools**: Import from Search Console or verify via `NEXT_PUBLIC_BING_SITE_VERIFICATION` and submit `https://aibizchamp.com/sitemap.xml`.
3. **Rich Results Test**: Test `https://aibizchamp.com`, `https://aibizchamp.com/services`, and `https://aibizchamp.com/services/ai-chatbot-development` in Google's Rich Results Test and Schema.org Validator.
4. **Social Profiles & Entity Consistency**: Create/update official Instagram, YouTube, LinkedIn, and X profiles linking to `https://aibizchamp.com` with consistent branding ("AI Biz Champ" / "AIBizChamp").
5. **Backlinks & Citations**: Link from Dr. G. Nalinipriya's academic/faculty/conference profiles, Google Scholar/ORCID (where appropriate), YouTube channel descriptions, and relevant AI/agency directories back to `https://aibizchamp.com`.
