import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { getAllArticles } from "@/lib/blog/articles";
import en from "@/lib/messages/en.json";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? "https://wishmint.in";

export const metadata: Metadata = {
  title: "Blog — Stories That Bring Hearts Closer",
  description:
    "Thoughtful ideas on birthdays, long-distance celebrations, meaningful digital surprises, and keeping memories alive with the people you love.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: buildOpenGraph({
    type: "website",
    url: "/blog",
    title: "Stories That Bring Hearts Closer | WishMint Blog",
    description:
      "Thoughtful ideas on birthdays, long-distance celebrations, meaningful digital surprises, and keeping memories alive.",
    images: [
      {
        url: "/images/story/Memory-Map.webp",
        width: 720,
        height: 480,
        alt: "WishMint Journal — Stories That Bring Hearts Closer",
      },
    ],
  }),
  twitter: buildTwitterCard({
    title: "Stories That Bring Hearts Closer | WishMint Blog",
    description:
      "Thoughtful ideas on birthdays, long-distance celebrations, and meaningful digital surprises.",
    images: ["/images/story/Memory-Map.webp"],
  }),
  robots: {
    index: true,
    follow: true,
  },
};

function formatPublishedDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

const CSS = `
.blog-page-root {
  min-height: 100dvh;
  background: linear-gradient(
    180deg,
    #FFFDFB 0%,
    var(--color-bg) 28%,
    var(--color-bg-blush) 100%
  );
  color: var(--color-text-dark);
  padding-top: calc(104px + env(safe-area-inset-top, 0px));
  padding-bottom: var(--space-24);
}

.blog-container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 56px;
}

@media (min-width: 1024px) {
  .blog-container {
    padding: 0 32px;
  }
}

.blog-hero {
  max-width: 720px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.blog-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.blog-dash {
  display: inline-block;
  width: 24px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.blog-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.blog-hero-title {
  font-family: var(--font-heading);
  font-size: clamp(2.25rem, 5vw, 3.375rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.blog-hero-sub {
  font-family: var(--font-ui);
  font-size: 1.0625rem;
  line-height: 1.7;
  color: var(--color-text-dark);
  opacity: 0.88;
  margin: 0;
  text-wrap: pretty;
}

.blog-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
}

@media (min-width: 640px) {
  .blog-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .blog-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.blog-card {
  display: flex;
  flex-direction: column;
  background: #FFFDFB;
  border: 1px solid var(--color-line);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 8px 28px -8px rgba(168, 90, 100, 0.1);
  transition: transform 240ms var(--ease-default), box-shadow 240ms var(--ease-default), border-color 240ms var(--ease-default);
}

@media (hover: hover) {
  .blog-card:hover {
    transform: translateY(-3px);
    border-color: color-mix(in srgb, var(--color-accent) 45%, var(--color-line));
    box-shadow: 0 16px 36px -10px rgba(168, 90, 100, 0.18);
  }
}

.blog-card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  background: var(--color-bg-blush);
  overflow: hidden;
}

.blog-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 22px 24px 24px;
  gap: 12px;
}

.blog-card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  font-family: var(--font-ui);
  font-size: 0.75rem;
  color: var(--color-muted);
}

.blog-category-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--color-fill);
  color: var(--color-accent-strong);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.blog-card-title {
  font-family: var(--font-heading);
  font-size: 1.4375rem;
  font-weight: 500;
  line-height: 1.25;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.blog-card-title-link {
  color: inherit;
  text-decoration: none;
}

.blog-card-title-link:focus-visible,
.blog-read-link:focus-visible,
.blog-cta-btn:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 6px;
}

.blog-card-excerpt {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  opacity: 0.85;
  margin: 0;
  flex: 1;
}

.blog-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid var(--color-line);
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  color: var(--color-muted);
}

.blog-read-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: var(--color-accent-strong);
  text-decoration: none;
}

@media (hover: hover) {
  .blog-read-link:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

.blog-cta-banner {
  background: linear-gradient(135deg, #FFFDFB 0%, #FDEEE7 100%);
  border: 1px solid color-mix(in srgb, var(--color-accent) 28%, var(--color-line));
  border-radius: 24px;
  padding: 36px 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  align-items: flex-start;
  justify-content: space-between;
  box-shadow: 0 12px 32px -12px rgba(168, 90, 100, 0.14);
}

@media (min-width: 768px) {
  .blog-cta-banner {
    flex-direction: row;
    align-items: center;
    padding: 40px 44px;
  }
}

.blog-cta-title {
  font-family: var(--font-heading);
  font-size: clamp(1.625rem, 3vw, 2.125rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 6px 0 8px;
  line-height: 1.2;
}

.blog-cta-desc {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  opacity: 0.88;
  margin: 0;
  max-width: 540px;
}

.blog-cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 26px;
  border-radius: 999px;
  background: var(--color-cta-bg);
  color: var(--color-cta-text);
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: transform 180ms var(--ease-default), background 180ms var(--ease-default);
}

@media (hover: hover) {
  .blog-cta-btn:hover {
    background: var(--color-cta-bg-hover);
    transform: translateY(-1px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .blog-card,
  .blog-cta-btn {
    transition: none;
  }
  .blog-card:hover,
  .blog-cta-btn:hover {
    transform: none;
  }
}
`;

export default function BlogIndexPage() {
  const articles = getAllArticles();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "WishMint Blog — Stories That Bring Hearts Closer",
        url: `${BASE_URL}/blog`,
        description:
          "Thoughtful ideas on birthdays, long-distance celebrations, meaningful digital surprises, and keeping memories alive.",
        publisher: {
          "@type": "Organization",
          "@id": `${BASE_URL}/#organization`,
          name: "WishMint",
          url: BASE_URL,
          sameAs: [en.landing.footer.instagramUrl],
        },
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
        ],
      },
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

      <main id="main-content" className="blog-page-root">
        <div className="blog-container">
          <header className="blog-hero">
            <div className="blog-overline-row">
              <span className="blog-dash" aria-hidden="true" />
              <p className="blog-overline">WishMint Journal</p>
            </div>
            <h1 className="blog-hero-title">Stories That Bring Hearts Closer</h1>
            <p className="blog-hero-sub">
              Thoughtful ideas for birthdays, long-distance surprises, heartfelt
              letters, and turning everyday memories into keepsakes people
              treasure.
            </p>
          </header>

          <section aria-label="Blog articles">
            <div className="blog-grid">
              {articles.map((article, index) => (
                <article key={article.slug} className="blog-card">
                  <Link
                    href={`/blog/${article.slug}`}
                    className="blog-card-media"
                    aria-label={article.title}
                  >
                    <Image
                      src={article.featuredImage.src}
                      alt={article.featuredImage.alt}
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 360px"
                      style={{ objectFit: "cover" }}
                      priority={index === 0}
                    />
                  </Link>

                  <div className="blog-card-body">
                    <div className="blog-card-meta">
                      <span className="blog-category-pill">
                        {article.category}
                      </span>
                      <span>{article.readingTime}</span>
                    </div>

                    <h2 className="blog-card-title">
                      <Link
                        href={`/blog/${article.slug}`}
                        className="blog-card-title-link"
                      >
                        {article.title}
                      </Link>
                    </h2>

                    <p className="blog-card-excerpt">{article.excerpt}</p>

                    <div className="blog-card-footer">
                      <time dateTime={article.publishedAt}>
                        {formatPublishedDate(article.publishedAt)}
                      </time>
                      <Link
                        href={`/blog/${article.slug}`}
                        className="blog-read-link"
                      >
                        Read Article
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="blog-cta-banner" aria-label="Create a WishMint surprise">
            <div>
              <div className="blog-overline-row">
                <span className="blog-dash" aria-hidden="true" />
                <p className="blog-overline">WishMint Studio</p>
              </div>
              <h2 className="blog-cta-title">
                Ready to make someone&apos;s birthday unforgettable?
              </h2>
              <p className="blog-cta-desc">
                Combine a wax-sealed letter, cherished photos, and a personal
                voice note into a private digital film they can open from
                anywhere.
              </p>
            </div>
            <Link href="/studio" className="blog-cta-btn">
              Create their surprise
            </Link>
          </aside>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
