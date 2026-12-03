export interface ServiceFAQ {
  q: string;
  a: string;
}

export interface ServiceItem {
  id: number;
  number: string;
  slug: string;
  name: string;
  category: "tech" | "video" | "publishing" | "visual";
  categoryLabel: string;
  tag: string;
  techStack: string;
  description: string;
  deliverables: string[];
  stat: { label: string; value: string };
  sla: string;
  imageSrc: string;
  imageAlt: string;
  sharedImageGroup?: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  overview: string[];
  benefits: string[];
  whoIsItFor: string[];
  processHighlights: { step: string; detail: string }[];
  pricingApproach: string;
  faqs: ServiceFAQ[];
  relatedSlugs: string[];
  indexable: boolean;
}
