import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import JsonLd from "@/components/seo/JsonLd";
import { allServices, getRelatedServices, getServiceBySlug } from "@/data/services";
import { absoluteUrl, seoConfig } from "@/lib/seo";
import { site } from "@/content/content";
import PayServiceButton from "@/components/payments/PayServiceButton";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return allServices.map((svc) => ({ slug: svc.slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) {
    return {
      title: "Service Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/services/${service.slug}`;
  const fullUrl = absoluteUrl(canonicalPath);

  return {
    title: service.seoTitle,
    description: service.seoDescription,
    keywords: [service.primaryKeyword, ...service.secondaryKeywords, seoConfig.brandName],
    alternates: {
      canonical: canonicalPath,
    },
    robots: service.indexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        }
      : { index: false, follow: true },
    openGraph: {
      title: `${service.seoTitle} | ${seoConfig.brandName}`,
      description: service.seoDescription,
      url: fullUrl,
      type: "website",
      images: [
        {
          url: absoluteUrl(`/services/${service.slug}/opengraph-image`),
          width: 1200,
          height: 630,
          alt: service.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.seoTitle} | ${seoConfig.brandName}`,
      description: service.seoDescription,
      images: [absoluteUrl(`/services/${service.slug}/opengraph-image`)],
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const relatedServices = getRelatedServices(service);
  const serviceUrl = absoluteUrl(`/services/${service.slug}`);
  const organizationId = absoluteUrl("/#organization");

  const serviceSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${serviceUrl}#service`,
    name: service.name,
    serviceType: service.name,
    category: service.categoryLabel,
    description: service.seoDescription,
    url: serviceUrl,
    image: absoluteUrl(service.imageSrc),
    provider: {
      "@type": "Organization",
      "@id": organizationId,
      name: seoConfig.brandName,
      url: seoConfig.siteUrl,
    },
    areaServed: seoConfig.areaServed.map((area) => ({
      "@type": "Place",
      name: area,
    })),
  };

  const faqSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: seoConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Services", item: absoluteUrl("/services") },
      { "@type": "ListItem", position: 3, name: service.name, item: serviceUrl },
    ],
  };

  return (
    <>
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />

      <article className="bg-[#090909] text-[#FFF4E5] min-h-screen pt-28 sm:pt-36 pb-20">
        <div className="container max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs UI */}
          <nav aria-label="Breadcrumb" className="mb-8 text-xs sm:text-sm font-bold text-[#F7E4C8]">
            <ol className="flex flex-wrap items-center gap-2 list-none">
              <li>
                <Link href="/" className="hover:text-[#FF5A00] transition-colors no-underline text-[#F7E4C8]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#FF5A00]">/</li>
              <li>
                <Link href="/services" className="hover:text-[#FF5A00] transition-colors no-underline text-[#F7E4C8]">
                  Services
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#FF5A00]">/</li>
              <li className="text-[#FFF4E5]" aria-current="page">
                {service.name}
              </li>
            </ol>
          </nav>

          {/* Hero Section */}
          <header className="mb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] text-xs font-black tracking-wider uppercase mb-4">
                <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
                <span>{service.categoryLabel} · #{service.number}</span>
              </div>

              <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight text-[#FFF4E5] leading-tight mb-4">
                {service.h1}
              </h1>

              <p className="text-base sm:text-lg text-[#F7E4C8] font-semibold leading-relaxed mb-5">
                {service.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold mb-6">
                <span className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#FF5A00]/70 text-[#FFF4E5]">
                  {service.techStack}
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#FF5A00]/70 text-[#FF8533]">
                  Turnaround: {service.sla}
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                <PayServiceButton
                  serviceSlug={service.slug}
                  serviceName={service.name}
                  label="Pay ₹2 & Book Now"
                />
                <Link
                  href="/#contact"
                  className="px-6 py-3 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-[#FF5A00] transition-colors no-underline"
                >
                  Request a Quote
                </Link>
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
                    `Hello AI Biz Champ, I would like to inquire about ${service.name}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-full border-2 border-[#FF5A00]/70 bg-[#090909] text-[#FFF4E5] font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-[#FF5A00] transition-colors no-underline"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border-2 border-[#FF5A00]/80 bg-[#141414] shadow-[0_0_30px_rgba(255,90,0,0.2)]">
                <Image
                  src={`${service.imageSrc}?v=4`}
                  alt={service.imageAlt}
                  fill
                  priority
                  className="object-contain object-center"
                  sizes="(max-width: 1024px) 100vw, 440px"
                />
              </div>
            </div>
          </header>

          {/* Overview */}
          <section aria-labelledby="overview-heading" className="mb-12 rounded-2xl border-2 border-[#FF5A00]/60 bg-[#141414] p-6 sm:p-8">
            <h2 id="overview-heading" className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5] mb-4">
              How {seoConfig.brandName} Delivers {service.name}
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-[#F7E4C8] font-semibold leading-relaxed">
              {service.overview.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </section>

          {/* Deliverables + Benefits + Who It's For */}
          <section className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border-2 border-[#FF5A00]/60 bg-[#141414] p-6">
              <h2 className="font-heading text-xl sm:text-2xl font-black text-[#FFF4E5] mb-4">
                Key Benefits
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base text-[#F7E4C8] font-semibold">
                {service.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#FF5A00] mt-2 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border-2 border-[#FF5A00]/60 bg-[#141414] p-6">
              <h2 className="font-heading text-xl sm:text-2xl font-black text-[#FFF4E5] mb-4">
                Who This Service Is For
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base text-[#F7E4C8] font-semibold">
                {service.whoIsItFor.map((w, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#FF5A00] mt-2 shrink-0" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Deliverables & Process */}
          <section aria-labelledby="process-heading" className="mb-12">
            <h2 id="process-heading" className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5] mb-6">
              Deliverables &amp; Execution Process
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {service.deliverables.map((deliv, i) => (
                <div key={i} className="rounded-xl border-2 border-[#FF5A00]/70 bg-[#141414] p-4">
                  <span className="text-xs font-mono font-black text-[#FF8533] block mb-1">
                    Deliverable 0{i + 1}
                  </span>
                  <p className="text-sm sm:text-base font-bold text-[#FFF4E5]">{deliv}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {service.processHighlights.map((item, i) => (
                <div key={i} className="rounded-xl border border-[#FF5A00]/50 bg-[#141414] p-4">
                  <span className="text-xs font-mono font-black text-[#FF5A00] block mb-1">
                    Step 0{i + 1}
                  </span>
                  <h3 className="font-heading text-base font-black text-[#FFF4E5] mb-1.5">{item.step}</h3>
                  <p className="text-xs sm:text-sm text-[#F7E4C8] font-semibold leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Pricing Approach */}
          <section aria-labelledby="pricing-heading" className="mb-12 rounded-2xl border-2 border-[#FF5A00]/60 bg-[#141414] p-6">
            <h2 id="pricing-heading" className="font-heading text-xl sm:text-2xl font-black text-[#FFF4E5] mb-2">
              Scoping &amp; Pricing Approach
            </h2>
            <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold leading-relaxed">
              {service.pricingApproach}
            </p>
          </section>

          {/* Visible FAQ Section */}
          <section aria-labelledby="faq-heading" className="mb-14">
            <h2 id="faq-heading" className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5] mb-6">
              Frequently Asked Questions — {service.name}
            </h2>
            <div className="space-y-4">
              {service.faqs.map((faq, idx) => (
                <div key={idx} className="rounded-xl border-2 border-[#FF5A00]/50 bg-[#141414] p-5">
                  <h3 className="font-heading text-base sm:text-lg font-black text-[#FFF4E5] mb-2">
                    {faq.q}
                  </h3>
                  <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Related Services */}
          {relatedServices.length > 0 && (
            <section aria-labelledby="related-heading" className="mb-12">
              <h2 id="related-heading" className="font-heading text-2xl font-black text-[#FFF4E5] mb-5">
                Related AI Biz Champ Services
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/services/${rel.slug}`}
                    className="rounded-xl border-2 border-[#FF5A00]/60 bg-[#141414] p-4 hover:border-[#FFF4E5] transition-colors no-underline block"
                  >
                    <span className="text-xs font-mono font-bold text-[#FF8533] block mb-1">
                      {rel.categoryLabel}
                    </span>
                    <h3 className="font-heading text-lg font-black text-[#FFF4E5] mb-1">{rel.name}</h3>
                    <p className="text-xs sm:text-sm text-[#F7E4C8] font-semibold line-clamp-2">
                      {rel.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Final CTA */}
          <section className="rounded-2xl border-2 border-[#FF5A00] bg-gradient-to-br from-[#141414] to-[#0D0D0D] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-heading text-2xl font-black text-[#FFF4E5] mb-2">
                Ready to Get Started with {service.name}?
              </h2>
              <p className="text-sm sm:text-base text-[#F7E4C8] font-semibold">
                Book a discovery consultation with {seoConfig.brandName} ({seoConfig.founder.name}) to scope your deliverables.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <PayServiceButton
                serviceSlug={service.slug}
                serviceName={service.name}
                label="Pay ₹2 & Get Started"
              />
              <Link
                href="/services"
                className="px-5 py-3 rounded-full border-2 border-[#FF5A00] bg-[#090909] text-[#FFF4E5] font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-[#FF5A00] transition-colors no-underline"
              >
                All 21 Services
              </Link>
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
