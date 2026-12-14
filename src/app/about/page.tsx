import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { about, site } from "@/content/content";
import { absoluteUrl, seoConfig } from "@/lib/seo";

const pageTitle = "About AI Biz Champ (AIBizChamp)";
const pageDescription =
  "Learn about AI Biz Champ (AIBizChamp / AI Biz Champion), our mission, and founder Dr. G. Nalinipriya—delivering 21 AI-powered digital services across India and worldwide.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `${pageTitle} | ${seoConfig.brandName}`,
    description: pageDescription,
    url: absoluteUrl("/about"),
    type: "website",
  },
  twitter: {
    title: `${pageTitle} | ${seoConfig.brandName}`,
    description: pageDescription,
  },
};

export default function AboutPage() {
  const organizationId = absoluteUrl("/#organization");

  const aboutPageSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": absoluteUrl("/about#webpage"),
    url: absoluteUrl("/about"),
    name: pageTitle,
    description: pageDescription,
    inLanguage: seoConfig.language,
    mainEntity: {
      "@type": "Organization",
      "@id": organizationId,
      name: seoConfig.brandName,
      alternateName: [...seoConfig.alternateNames],
      url: seoConfig.siteUrl,
      email: seoConfig.email,
      areaServed: seoConfig.areaServed,
      founder: {
        "@type": "Person",
        name: about.name,
        jobTitle: about.title,
        description: seoConfig.founder.description,
      },
    },
  };

  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: seoConfig.siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "About",
        item: absoluteUrl("/about"),
      },
    ],
  };

  return (
    <>
      <JsonLd data={aboutPageSchema} />
      <JsonLd data={breadcrumbSchema} />

      <div className="bg-[#090909] text-[#FFF4E5] min-h-screen pt-28 sm:pt-36 pb-20">
        <div className="container max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-8 text-xs sm:text-sm font-bold text-[#F7E4C8]">
            <ol className="flex items-center gap-2 list-none">
              <li>
                <Link href="/" className="hover:text-[#FF5A00] transition-colors no-underline text-[#F7E4C8]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#FF5A00]">/</li>
              <li className="text-[#FFF4E5]" aria-current="page">
                About AI Biz Champ
              </li>
            </ol>
          </nav>

          {/* Hero / Header */}
          <header className="mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] text-xs font-black tracking-wider uppercase mb-4">
              <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
              <span>About Us · {seoConfig.tagline}</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight text-[#FFF4E5] leading-tight mb-5">
              About <span className="text-[#FF5A00]">AI Biz Champ</span> (AIBizChamp)
            </h1>

            <p className="text-base sm:text-lg text-[#F7E4C8] font-semibold leading-relaxed max-w-3xl">
              {seoConfig.brandName} — also known as AIBizChamp and AI Biz Champion — is an online,
              India-wide and global AI digital services agency led by{" "}
              <strong className="text-[#FFF4E5]">{about.name}</strong>. We combine modern AI workflows
              with rigorous human oversight to deliver 21 specialized creative, video, web, AI agent,
              and research services.
            </p>
          </header>

          {/* Mission & Service Model */}
          <section aria-labelledby="mission-heading" className="mb-14 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border-2 border-[#FF5A00]/75 bg-[#141414] p-6 sm:p-7">
              <h2 id="mission-heading" className="font-heading text-xl sm:text-2xl font-black text-[#FFF4E5] mb-3">
                Our Mission
              </h2>
              <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold leading-relaxed">
                Our guiding principle is simple: <strong className="text-[#FFF4E5]">{seoConfig.tagline}</strong>.
                We help businesses, creators, educators, and researchers turn ideas into production-ready
                digital assets—ranging from posters, logos, and AI videos to websites, custom ChatGPT
                assistants, autonomous AI agents, and academic research support.
              </p>
            </div>

            <div className="rounded-2xl border-2 border-[#FF5A00]/75 bg-[#141414] p-6 sm:p-7">
              <h2 className="font-heading text-xl sm:text-2xl font-black text-[#FFF4E5] mb-3">
                Where We Serve
              </h2>
              <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold leading-relaxed">
                {seoConfig.brandName} operates as an online digital consultancy serving clients across{" "}
                <strong className="text-[#FFF4E5]">India and worldwide</strong>. Every engagement follows a
                transparent 4-step workflow—Discover, Design, Build, and Deliver—with dedicated communication
                via email and WhatsApp.
              </p>
            </div>
          </section>

          {/* Founder & Leadership */}
          <section
            aria-labelledby="founder-heading"
            className="mb-14 rounded-2xl border-2 border-[#FF5A00]/80 bg-[#141414] p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-4">
                <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden border-2 border-[#FF5A00]/70 bg-[#090909]">
                  <Image
                    src={about.portrait.src}
                    alt={about.portrait.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 320px"
                  />
                </div>
              </div>

              <div className="md:col-span-8">
                <p className="text-xs font-mono font-black uppercase tracking-wider text-[#FF8533] mb-1">
                  Founder &amp; Leadership
                </p>
                <h2 id="founder-heading" className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5] mb-2">
                  {about.name}
                </h2>
                <p className="text-sm font-bold text-[#FF8533] mb-5">{about.title}</p>

                <div className="space-y-4 text-sm sm:text-base text-[#F7E4C8] font-semibold leading-relaxed text-justify mb-6">
                  {about.bio.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {/* Verified Credentials */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#FF5A00]/40">
                  {about.credentials.map((cred) => (
                    <div key={cred.label} className="rounded-xl bg-[#090909] border border-[#FF5A00]/50 p-3.5">
                      <p className="text-[11px] font-mono font-black uppercase tracking-wider text-[#FF8533]">
                        {cred.label}
                      </p>
                      <p className="text-sm font-bold text-[#FFF4E5] mt-0.5">{cred.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Contact & CTA */}
          <section
            aria-labelledby="about-contact-heading"
            className="rounded-2xl border-2 border-[#FF5A00] bg-gradient-to-br from-[#141414] to-[#0D0D0D] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div>
              <h2 id="about-contact-heading" className="font-heading text-2xl font-black text-[#FFF4E5] mb-2">
                Work With AI Biz Champ
              </h2>
              <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold mb-3">
                Reach out to discuss your project scope, deliverables, and timeline.
              </p>
              <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-bold text-[#FFF4E5]">
                <a href={`mailto:${site.email}`} className="hover:text-[#FF5A00] transition-colors">
                  Email: {site.email}
                </a>
                <span className="text-[#FF5A00]" aria-hidden="true">•</span>
                <a
                  href={`https://wa.me/${site.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FF5A00] transition-colors"
                >
                  WhatsApp: {site.phone}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/#services"
                className="px-5 py-3 rounded-full border-2 border-[#FF5A00] bg-[#090909] text-[#FFF4E5] font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-[#FF5A00] transition-colors no-underline"
              >
                Explore 21 Services
              </Link>
              <Link
                href="/#contact"
                className="px-5 py-3 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-xs sm:text-sm uppercase tracking-wider hover:opacity-95 transition-opacity no-underline"
              >
                Book Consultation
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
