import type { ServiceItem } from "./service-types";
import { servicesPart1 } from "./services-part1";
import { servicesPart2 } from "./services-part2";

export type { ServiceItem, ServiceFAQ } from "./service-types";

export const allServices: ServiceItem[] = [...servicesPart1, ...servicesPart2];

export const serviceCategories = [
  { id: "all", label: "All Services", count: allServices.length },
  {
    id: "visual",
    label: "Brand & Visual",
    count: allServices.filter((s) => s.category === "visual").length,
  },
  {
    id: "video",
    label: "Video & AI Film",
    count: allServices.filter((s) => s.category === "video").length,
  },
  {
    id: "tech",
    label: "Web, Apps & AI",
    count: allServices.filter((s) => s.category === "tech").length,
  },
  {
    id: "publishing",
    label: "Content, Music & Research",
    count: allServices.filter((s) => s.category === "publishing").length,
  },
] as const;

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return allServices.find((s) => s.slug === slug);
}

export function getRelatedServices(service: ServiceItem): ServiceItem[] {
  return service.relatedSlugs
    .map((slug) => getServiceBySlug(slug))
    .filter((s): s is ServiceItem => Boolean(s));
}

export function getIndexableServices(): ServiceItem[] {
  return allServices.filter((s) => s.indexable);
}
