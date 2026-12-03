import Hero from "@/components/sections/Hero";
import MarqueeRibbon from "@/components/sections/MarqueeRibbon";
import Services from "@/components/sections/Services";
import About from "@/components/sections/About";
import Process from "@/components/sections/Process";
import FAQ from "@/components/sections/FAQ";
import Contact from "@/components/sections/Contact";
import JsonLd from "@/components/seo/JsonLd";
import { absoluteUrl, seoConfig } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: seoConfig.defaultTitle,
  },
  description: seoConfig.defaultDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    url: seoConfig.siteUrl,
  },
  twitter: {
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
  },
};

export default function Home() {
  const organizationId = absoluteUrl("/#organization");
  const websiteId = absoluteUrl("/#website");

  const organizationSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: seoConfig.brandName,
    alternateName: [...seoConfig.alternateNames],
    url: seoConfig.siteUrl,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(seoConfig.logoPath),
    },
    description: seoConfig.defaultDescription,
    email: seoConfig.email,
    areaServed: seoConfig.areaServed.map((area) => ({
      "@type": "Place",
      name: area,
    })),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: seoConfig.email,
      telephone: seoConfig.phone,
      availableLanguage: ["English"],
    },
    founder: {
      "@type": "Person",
      name: seoConfig.founder.name,
      jobTitle: seoConfig.founder.jobTitle,
    },
    ...(seoConfig.sameAs.length > 0 ? { sameAs: seoConfig.sameAs } : {}),
    // TODO: If you add a physical office address later, you can extend this or add
    // ProfessionalService / LocalBusiness with PostalAddress here.
  };

  const websiteSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    url: seoConfig.siteUrl,
    name: seoConfig.brandName,
    alternateName: [...seoConfig.alternateNames],
    description: seoConfig.defaultDescription,
    inLanguage: seoConfig.language,
    publisher: {
      "@id": organizationId,
    },
  };

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
      <Hero />
      <MarqueeRibbon />
      <Services />
      <About />
      <Process />
      <FAQ />
      <Contact />
    </>
  );
}
