import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { blogPosts } from "@/data/blog";
import { absoluteUrl, seoConfig } from "@/lib/seo";

const pageTitle = "AI Biz Champ Blog & Guides";
const pageDescription =
  "Practical guides from AI Biz Champ (Dr. G. Nalinipriya) on AI chatbots, AI agents, video production, and academic research workflows.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/blog",
  },
  robots: {
    index: false, // TODO: Set to index: true once starter posts are reviewed
    follow: true,
  },
};

export default function BlogIndexPage() {
  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: seoConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <div className="bg-[#090909] text-[#FFF4E5] min-h-screen pt-28 sm:pt-36 pb-20">
        <div className="container max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-xs sm:text-sm font-bold text-[#F7E4C8]">
            <ol className="flex items-center gap-2 list-none">
              <li>
                <Link href="/" className="hover:text-[#FF5A00] transition-colors no-underline text-[#F7E4C8]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#FF5A00]">/</li>
              <li className="text-[#FFF4E5]" aria-current="page">
                Blog
              </li>
            </ol>
          </nav>

          <header className="mb-12">
            <h1 className="font-heading text-3xl sm:text-5xl font-black text-[#FFF4E5] mb-4">
              {seoConfig.brandName} <span className="text-[#FF5A00]">Insights</span>
            </h1>
            <p className="text-base sm:text-lg text-[#F7E4C8] font-semibold max-w-2xl">
              Guides on AI automation, generative video, digital publishing, and research workflows.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogPosts.map((post) => (
              <article
                key={post.slug}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#FF5A00]/70 bg-[#141414] p-6 hover:border-[#FFF4E5] transition-colors"
              >
                <div>
                  <span className="text-xs font-mono font-bold text-[#FF8533] block mb-2">
                    {post.category} · {post.readingTime}
                  </span>
                  <h2 className="font-heading text-xl font-black text-[#FFF4E5] mb-2">
                    <Link href={`/blog/${post.slug}`} className="no-underline text-inherit hover:text-[#FF5A00]">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-[#F7E4C8] font-semibold leading-relaxed mb-4">
                    {post.description}
                  </p>
                </div>

                <Link
                  href={`/blog/${post.slug}`}
                  className="text-xs font-black text-[#FF5A00] hover:text-[#FFF4E5] no-underline uppercase tracking-wider"
                >
                  Read Guide →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
