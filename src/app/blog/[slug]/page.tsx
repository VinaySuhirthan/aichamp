import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { blogPosts, getBlogPostBySlug } from "@/data/blog";
import { getServiceBySlug } from "@/data/services";
import { absoluteUrl, seoConfig } from "@/lib/seo";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Post Not Found", robots: { index: false, follow: false } };
  }

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    robots: post.indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: `${post.title} | ${seoConfig.brandName}`,
      description: post.description,
      url: absoluteUrl(`/blog/${post.slug}`),
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const postUrl = absoluteUrl(`/blog/${post.slug}`);
  const relatedServices = post.relatedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const articleSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    url: postUrl,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: seoConfig.brandName,
      url: seoConfig.siteUrl,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(seoConfig.logoPath),
      },
    },
  };

  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: seoConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
      { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
    ],
  };

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />

      <article className="bg-[#090909] text-[#FFF4E5] min-h-screen pt-28 sm:pt-36 pb-20">
        <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-xs sm:text-sm font-bold text-[#F7E4C8]">
            <ol className="flex flex-wrap items-center gap-2 list-none">
              <li>
                <Link href="/" className="hover:text-[#FF5A00] transition-colors no-underline text-[#F7E4C8]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#FF5A00]">/</li>
              <li>
                <Link href="/blog" className="hover:text-[#FF5A00] transition-colors no-underline text-[#F7E4C8]">
                  Blog
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#FF5A00]">/</li>
              <li className="text-[#FFF4E5]" aria-current="page">
                {post.title}
              </li>
            </ol>
          </nav>

          <header className="mb-10">
            <p className="text-xs font-mono font-bold text-[#FF8533] mb-3">
              {post.category} · {post.publishedAt} · {post.readingTime}
            </p>
            <h1 className="font-heading text-3xl sm:text-5xl font-black text-[#FFF4E5] leading-tight mb-4">
              {post.title}
            </h1>
            <p className="text-base sm:text-lg text-[#F7E4C8] font-semibold leading-relaxed">
              {post.description}
            </p>
            <p className="text-xs font-bold text-[#FFF4E5] mt-3">By {post.author}</p>
          </header>

          <div className="space-y-8 mb-12">
            {post.sections.map((section, idx) => (
              <section key={idx} className="rounded-2xl border-2 border-[#FF5A00]/50 bg-[#141414] p-6">
                <h2 className="font-heading text-xl sm:text-2xl font-black text-[#FFF4E5] mb-3">
                  {section.heading}
                </h2>
                <div className="space-y-3 text-sm sm:text-base text-[#F7E4C8] font-semibold leading-relaxed">
                  {section.body.map((p, pi) => (
                    <p key={pi}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {relatedServices.length > 0 && (
            <section aria-labelledby="blog-services-heading">
              <h2 id="blog-services-heading" className="font-heading text-2xl font-black text-[#FFF4E5] mb-4">
                Related {seoConfig.brandName} Services
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {relatedServices.map((svc) => (
                  <Link
                    key={svc.slug}
                    href={`/services/${svc.slug}`}
                    className="rounded-xl border-2 border-[#FF5A00]/60 bg-[#141414] p-4 hover:border-[#FFF4E5] transition-colors no-underline block"
                  >
                    <h3 className="font-heading text-base font-black text-[#FFF4E5] mb-1">{svc.name}</h3>
                    <p className="text-xs text-[#F7E4C8] font-semibold line-clamp-2">{svc.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
