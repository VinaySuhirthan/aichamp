import { MetadataRoute } from "next";
import { absoluteUrl, seoConfig } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: seoConfig.siteUrl, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: absoluteUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/privacy"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/terms"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/disclaimer"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/refund"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
