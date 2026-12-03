import { MetadataRoute } from "next";
import { absoluteUrl, seoConfig } from "@/lib/seo";
import { getIndexableServices } from "@/data/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const serviceEntries: MetadataRoute.Sitemap = getIndexableServices().map((svc) => ({
    url: absoluteUrl(`/services/${svc.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [
    { url: seoConfig.siteUrl, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: absoluteUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/services"), lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    ...serviceEntries,
    { url: absoluteUrl("/privacy"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/terms"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/disclaimer"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/refund"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
