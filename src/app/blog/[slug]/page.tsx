import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import {
  extractToc,
  getAllArticles,
  getArticleBySlug,
  getRelatedArticles,
} from "@/lib/blog/articles";
import type { BlogTextSegment } from "@/lib/blog/types";
import en from "@/lib/messages/en.json";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? "https://wishmint.in";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const canonicalPath = `/blog/${article.slug}`;
  return {
    title: article.seoTitle,
    description: article.metaDescription,
    keywords: [article.primaryKeyword, ...article.secondaryKeywords],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: buildOpenGraph({
      type: "article",
      url: canonicalPath,
      title: article.seoTitle,
      description: article.metaDescription,
      publishedTime: `${article.publishedAt}T00:00:00.000Z`,
      modifiedTime: `${article.updatedAt || article.publishedAt}T00:00:00.000Z`,
      section: article.category,
      images: [
        {
          url: article.featuredImage.src,
          width: article.featuredImage.width,
          height: article.featuredImage.height,
          alt: article.featuredImage.alt,
        },
      ],
    }),
    twitter: buildTwitterCard({
      title: article.seoTitle,
      description: article.metaDescription,
      images: [article.featuredImage.src],
    }),
    robots: {
      index: true,
      follow: true,
    },
  };
}

function formatPublishedDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

function renderSegments(segments: BlogTextSegment[]) {
  return segments.map((seg, idx) =>
    seg.type === "link" ? (
      <Link key={idx} href={seg.href} className="article-inline-link">
        {seg.text}
      </Link>
    ) : (
      <span key={idx}>{seg.text}</span>
    )
  );
}

const CSS = `
.article-page-root {
  min-height: 100dvh;
  background: linear-gradient(
    180deg,
    #FFFDFB 0%,
    var(--color-bg) 20%,
    var(--color-bg-blush) 100%
  );
  color: var(--color-text-dark);
  padding-top: calc(96px + env(safe-area-inset-top, 0px));
  padding-bottom: var(--space-24);
}

.article-shell {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
}

@media (min-width: 1024px) {
  .article-shell {
    padding: 0 32px;
  }
}

.article-back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-ui);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-accent-strong);
  text-decoration: none;
  margin-bottom: 24px;
}

@media (hover: hover) {
  .article-back-link:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

.article-header {
  max-width: 780px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.article-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  color: var(--color-muted);
}

.article-category-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--color-fill);
  color: var(--color-accent-strong);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.article-h1 {
  font-family: var(--font-heading);
  font-size: clamp(2rem, 4.5vw, 3.125rem);
  font-weight: 500;
  line-height: 1.14;
  letter-spacing: -0.02em;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.article-hero-image-wrap {
  position: relative;
  width: 100%;
  max-width: 820px;
  aspect-ratio: 3 / 2;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid var(--color-line);
  box-shadow: 0 16px 40px -12px rgba(168, 90, 100, 0.16);
  margin-bottom: 40px;
  background: var(--color-bg-blush);
}

.article-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  align-items: start;
}

@media (min-width: 1024px) {
  .article-layout {
    grid-template-columns: minmax(0, 740px) 280px;
    justify-content: space-between;
    gap: 48px;
  }
}

.article-toc-mobile {
  background: #FFFDFB;
  border: 1px solid var(--color-line);
  border-radius: 18px;
  padding: 18px 20px;
  margin-bottom: 28px;
}

@media (min-width: 1024px) {
  .article-toc-mobile {
    display: none;
  }
}

.article-toc-desktop {
  display: none;
}

@media (min-width: 1024px) {
  .article-toc-desktop {
    display: block;
    position: sticky;
    top: 92px;
    background: #FFFDFB;
    border: 1px solid var(--color-line);
    border-radius: 20px;
    padding: 22px 22px;
    box-shadow: 0 8px 24px -10px rgba(168, 90, 100, 0.1);
  }
}

.article-toc-title {
  font-family: var(--font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0 0 12px;
}

.article-toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.article-toc-link {
  display: block;
  font-family: var(--font-ui);
  font-size: 0.84375rem;
  line-height: 1.45;
  color: var(--color-text-dark);
  text-decoration: none;
  opacity: 0.85;
  transition: color 160ms var(--ease-default), opacity 160ms var(--ease-default);
}

@media (hover: hover) {
  .article-toc-link:hover {
    color: var(--color-accent-strong);
    opacity: 1;
  }
}

.article-prose {
  font-family: var(--font-ui);
  font-size: 1.03125rem;
  line-height: 1.78;
  color: var(--color-text-dark);
}

.article-prose h2 {
  font-family: var(--font-heading);
  font-size: clamp(1.5rem, 2.8vw, 1.9375rem);
  font-weight: 500;
  line-height: 1.24;
  color: var(--color-ink-strong);
  margin: 40px 0 14px;
  scroll-margin-top: 96px;
}

.article-prose h3 {
  font-family: var(--font-heading);
  font-size: 1.3125rem;
  font-weight: 500;
  line-height: 1.3;
  color: var(--color-ink-strong);
  margin: 28px 0 10px;
  scroll-margin-top: 96px;
}

.article-prose p {
  margin: 0 0 16px;
}

.article-prose ul {
  margin: 0 0 20px;
  padding-left: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.article-prose li::marker {
  color: var(--color-accent);
}

.article-inline-link {
  color: var(--color-accent-strong);
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.article-quote {
  margin: 20px 0 24px;
  padding: 20px 24px;
  border-left: 3px solid var(--color-accent);
  background: #FFFDFB;
  border-radius: 0 16px 16px 0;
  font-family: var(--font-heading);
  font-style: italic;
  font-size: 1.25rem;
  line-height: 1.55;
  color: var(--color-ink-strong);
  box-shadow: 0 4px 18px -8px rgba(168, 90, 100, 0.1);
}

.article-cta-box {
  margin: 36px 0;
  padding: 28px 26px;
  border-radius: 22px;
  background: linear-gradient(135deg, #FFFDFB 0%, #FDEEE7 100%);
  border: 1px solid color-mix(in srgb, var(--color-accent) 28%, var(--color-line));
  box-shadow: 0 10px 28px -12px rgba(168, 90, 100, 0.14);
}

.article-cta-eyebrow {
  font-family: var(--font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0 0 8px;
}

.article-cta-heading {
  font-family: var(--font-heading);
  font-size: 1.625rem;
  font-weight: 500;
  line-height: 1.25;
  color: var(--color-ink-strong);
  margin: 0 0 10px;
}

.article-cta-body {
  margin: 0 0 18px;
  font-size: 0.96875rem;
  line-height: 1.65;
}

.article-cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 24px;
  border-radius: 999px;
  background: var(--color-cta-bg);
  color: var(--color-cta-text);
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  font-weight: 500;
  text-decoration: none;
  transition: transform 180ms var(--ease-default), background 180ms var(--ease-default);
}

@media (hover: hover) {
  .article-cta-btn:hover {
    background: var(--color-cta-bg-hover);
    transform: translateY(-1px);
  }
}

.article-faq-section {
  margin-top: 44px;
  padding-top: 32px;
  border-top: 1px solid var(--color-line);
}

.article-faq-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 18px;
}

.article-faq-item {
  background: #FFFDFB;
  border: 1px solid var(--color-line);
  border-radius: 16px;
  padding: 20px 22px;
}

.article-faq-q {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 0 0 8px;
  line-height: 1.3;
}

.article-faq-a {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.68;
  color: var(--color-text-dark);
  opacity: 0.9;
  margin: 0;
}

.article-related {
  margin-top: 56px;
  padding-top: 36px;
  border-top: 1px solid var(--color-line);
}

.article-related-heading {
  font-family: var(--font-heading);
  font-size: 1.75rem;
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 0 0 20px;
}

.article-related-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

@media (min-width: 640px) {
  .article-related-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.article-related-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border-radius: 18px;
  background: #FFFDFB;
  border: 1px solid var(--color-line);
  text-decoration: none;
  color: inherit;
}

.article-back-link:focus-visible,
.article-toc-link:focus-visible,
.article-inline-link:focus-visible,
.article-cta-btn:focus-visible,
.article-related-card:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 6px;
}
`;

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const toc = extractToc(article);
  const related = getRelatedArticles(article.slug, 4);
  const articleUrl = `${BASE_URL}/blog/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: article.title,
        description: article.metaDescription,
        image: [`${BASE_URL}${article.featuredImage.src}`],
        datePublished: `${article.publishedAt}T00:00:00.000Z`,
        dateModified: `${article.updatedAt || article.publishedAt}T00:00:00.000Z`,
        author: {
          "@type": "Organization",
          "@id": `${BASE_URL}/#organization`,
          name: "WishMint",
          url: BASE_URL,
          sameAs: [en.landing.footer.instagramUrl],
        },
        publisher: {
          "@type": "Organization",
          "@id": `${BASE_URL}/#organization`,
          name: "WishMint",
          url: BASE_URL,
          sameAs: [en.landing.footer.instagramUrl],
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": articleUrl,
        },
        keywords: [article.primaryKeyword, ...article.secondaryKeywords].join(
          ", "
        ),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: BASE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${BASE_URL}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: articleUrl,
          },
        ],
      },
      ...(article.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: article.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div data-surface="blush">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <style>{CSS}</style>
      <LandingNav />

      <main id="main-content" className="article-page-root">
        <div className="article-shell">
          <nav aria-label="Breadcrumb">
            <Link href="/blog" className="article-back-link">
              <span aria-hidden="true">&larr;</span>
              Back to Blog
            </Link>
          </nav>

          <article>
            <header className="article-header">
              <div className="article-meta-row">
                <span className="article-category-pill">
                  {article.category}
                </span>
                <time dateTime={article.publishedAt}>
                  {formatPublishedDate(article.publishedAt)}
                </time>
                <span aria-hidden="true">&middot;</span>
                <span>{article.readingTime}</span>
              </div>

              <h1 className="article-h1">{article.title}</h1>
            </header>

            <div className="article-hero-image-wrap">
              <Image
                src={article.featuredImage.src}
                alt={article.featuredImage.alt}
                fill
                sizes="(max-width: 860px) 100vw, 820px"
                style={{ objectFit: "cover" }}
                priority
              />
            </div>

            <div className="article-layout">
              <div>
                {/* Mobile Table of Contents */}
                {toc.length > 0 && (
                  <nav
                    aria-label="Table of contents"
                    className="article-toc-mobile"
                  >
                    <p className="article-toc-title">In this article</p>
                    <ol className="article-toc-list">
                      {toc.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="article-toc-link"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}

                {/* Article Body */}
                <div className="article-prose">
                  {article.blocks.map((block, index) => {
                    if (block.type === "heading") {
                      return block.level === 2 ? (
                        <h2 key={index} id={block.id}>
                          {block.text}
                        </h2>
                      ) : (
                        <h3 key={index} id={block.id}>
                          {block.text}
                        </h3>
                      );
                    }

                    if (block.type === "paragraph") {
                      return <p key={index}>{renderSegments(block.segments)}</p>;
                    }

                    if (block.type === "list") {
                      return (
                        <ul key={index}>
                          {block.items.map((item, liIdx) => (
                            <li key={liIdx}>{renderSegments(item)}</li>
                          ))}
                        </ul>
                      );
                    }

                    if (block.type === "quote") {
                      return (
                        <blockquote key={index} className="article-quote">
                          &ldquo;{block.text}&rdquo;
                        </blockquote>
                      );
                    }

                    if (block.type === "cta") {
                      return (
                        <aside
                          key={index}
                          className="article-cta-box"
                          aria-label={block.heading}
                        >
                          {block.eyebrow && (
                            <p className="article-cta-eyebrow">
                              {block.eyebrow}
                            </p>
                          )}
                          <h3 className="article-cta-heading">
                            {block.heading}
                          </h3>
                          <p className="article-cta-body">{block.body}</p>
                          <Link href={block.href} className="article-cta-btn">
                            {block.buttonLabel}
                          </Link>
                        </aside>
                      );
                    }

                    return null;
                  })}

                  {/* Frequently Asked Questions */}
                  {article.faqs.length > 0 && (
                    <section
                      id="frequently-asked-questions"
                      className="article-faq-section"
                      aria-labelledby="faq-heading"
                    >
                      <h2 id="faq-heading">Frequently Asked Questions</h2>
                      <div className="article-faq-list">
                        {article.faqs.map((faq, idx) => (
                          <div key={idx} className="article-faq-item">
                            <h3 className="article-faq-q">{faq.question}</h3>
                            <p className="article-faq-a">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Related Articles */}
                <section
                  className="article-related"
                  aria-labelledby="related-heading"
                >
                  <h2 id="related-heading" className="article-related-heading">
                    {related.length > 0
                      ? "Related Articles"
                      : "Continue Exploring"}
                  </h2>
                  {related.length > 0 ? (
                    <div className="article-related-grid">
                      {related.map((rel) => (
                        <Link
                          key={rel.slug}
                          href={`/blog/${rel.slug}`}
                          className="article-related-card"
                        >
                          <span className="article-category-pill">
                            {rel.category}
                          </span>
                          <span
                            style={{
                              fontFamily: "var(--font-heading)",
                              fontSize: "1.25rem",
                              fontWeight: 500,
                              color: "var(--color-ink-strong)",
                            }}
                          >
                            {rel.title}
                          </span>
                          <span
                            style={{
                              fontFamily: "var(--font-ui)",
                              fontSize: "0.8125rem",
                              color: "var(--color-muted)",
                            }}
                          >
                            {rel.readingTime}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="article-related-grid">
                      <Link href="/blog" className="article-related-card">
                        <span className="article-category-pill">
                          WishMint Journal
                        </span>
                        <span
                          style={{
                            fontFamily: "var(--font-heading)",
                            fontSize: "1.25rem",
                            fontWeight: 500,
                            color: "var(--color-ink-strong)",
                          }}
                        >
                          Browse all stories on WishMint Blog
                        </span>
                      </Link>
                      <Link href="/studio" className="article-related-card">
                        <span className="article-category-pill">
                          Create a Gift
                        </span>
                        <span
                          style={{
                            fontFamily: "var(--font-heading)",
                            fontSize: "1.25rem",
                            fontWeight: 500,
                            color: "var(--color-ink-strong)",
                          }}
                        >
                          Build a personalized birthday surprise
                        </span>
                      </Link>
                    </div>
                  )}
                </section>
              </div>

              {/* Sticky Desktop Table of Contents */}
              {toc.length > 0 && (
                <aside
                  aria-label="Table of contents"
                  className="article-toc-desktop"
                >
                  <p className="article-toc-title">In this article</p>
                  <ol className="article-toc-list">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`} className="article-toc-link">
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </aside>
              )}
            </div>
          </article>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
