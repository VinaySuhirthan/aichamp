import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import JsonLd from "@/components/seo/JsonLd";
import { allServices, serviceCategories } from "@/data/services";
import { absoluteUrl, seoConfig } from "@/lib/seo";
import PayServiceButton from "@/components/payments/PayServiceButton";

const pageTitle = "AI Services Directory (21 Services)";
const pageDescription =
  "Explore all 21 AI-powered services by AI Biz Champ (AIBizChamp): poster & logo design, AI video, YouTube growth, websites, AI SEO, chatbots, AI agents, workshops, e-books, and research assistance.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: `${pageTitle} | ${seoConfig.brandName}`,
    description: pageDescription,
    url: absoluteUrl("/services"),
    type: "website",
  },
  twitter: {
    title: `${pageTitle} | ${seoConfig.brandName}`,
    description: pageDescription,
  },
};

export default function ServicesHubPage() {
  const itemListSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${seoConfig.brandName} Services`,
    description: pageDescription,
    url: absoluteUrl("/services"),
    numberOfItems: allServices.length,
    itemListElement: allServices.map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: svc.name,
      url: absoluteUrl(`/services/${svc.slug}`),
    })),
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
        name: "Services",
        item: absoluteUrl("/services"),
      },
    ],
  };

  const categories = serviceCategories.filter((c) => c.id !== "all");

  return (
    <>
      <JsonLd data={itemListSchema} />
      <JsonLd data={breadcrumbSchema} />

      <div className="bg-[#090909] text-[#FFF4E5] min-h-screen pt-28 sm:pt-36 pb-20">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
                Services
              </li>
            </ol>
          </nav>

          {/* Header */}
          <header className="mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] text-xs font-black tracking-wider uppercase mb-4">
              <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
              <span>21 Specialized Capabilities</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight text-[#FFF4E5] leading-tight mb-4">
              {seoConfig.brandName} <span className="text-[#FF5A00]">AI Services</span>
            </h1>

            <p className="text-base sm:text-lg text-[#F7E4C8] font-semibold leading-relaxed max-w-3xl">
              Explore all 21 AI-powered creative, video, web, AI SEO, workshop, and research services offered by{" "}
              <strong className="text-[#FFF4E5]">AI Biz Champ (AIBizChamp)</strong> across India and worldwide.
            </p>
          </header>

          {/* Grouped Service Grid */}
          <div className="space-y-14">
            {categories.map((cat) => {
              const items = allServices.filter((s) => s.category === cat.id);
              return (
                <section key={cat.id} aria-labelledby={`cat-${cat.id}`}>
                  <div className="flex items-center justify-between border-b-2 border-[#FF5A00]/50 pb-3 mb-6">
                    <h2 id={`cat-${cat.id}`} className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5]">
                      {cat.label}
                    </h2>
                    <span className="text-xs font-mono font-black px-3 py-1 rounded-full bg-[#141414] border border-[#FF5A00]/70 text-[#FF8533]">
                      {items.length} Services
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((svc) => (
                      <article
                        key={svc.id}
                        className="group flex flex-col justify-between rounded-2xl border-2 border-[#FF5A00]/70 bg-[#141414] p-5 hover:border-[#FFF4E5] transition-all"
                      >
                        <div>
                          <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-[#FF5A00]/50 bg-[#090909] mb-4">
                            <Image
                              src={`${svc.imageSrc}?v=4`}
                              alt={svc.imageAlt}
                              fill
                              className="object-contain object-center group-hover:scale-[1.03] transition-transform duration-300"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                            />
                          </div>

                          <div className="flex items-center justify-between text-xs font-mono font-bold text-[#FF8533] mb-1.5">
                            <span>{svc.tag}</span>
                            <span>{svc.number}</span>
                          </div>

                          <h3 className="font-heading text-xl font-black text-[#FFF4E5] group-hover:text-[#FF5A00] transition-colors mb-2">
                            <Link href={`/services/${svc.slug}`} className="no-underline text-inherit">
                              {svc.name}
                            </Link>
                          </h3>

                          <p className="text-sm text-[#F7E4C8] font-semibold leading-relaxed mb-4">
                            {svc.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#FF5A00]/35 flex items-center justify-between gap-2 text-xs font-bold">
                          <PayServiceButton
                            serviceSlug={svc.slug}
                            serviceName={svc.name}
                            label="Pay ₹2"
                            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border border-[#FFF4E5]/80 font-black text-[11px] uppercase tracking-wider hover:opacity-95 transition-opacity cursor-pointer"
                          />
                          <Link
                            href={`/services/${svc.slug}`}
                            className="text-[#FF5A00] hover:text-[#FFF4E5] font-black no-underline"
                          >
                            View {svc.name} →
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
