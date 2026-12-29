import Link from "next/link";
import en from "@/lib/messages/en.json";
import { getAllArticles } from "@/lib/blog/articles";

const BLOG_GUIDES_CSS = `
.blog-guides-section {
  background: var(--color-bg);
  padding-top: var(--space-20);
  padding-bottom: var(--space-20);
  position: relative;
  overflow-x: clip;
}

.blog-guides-container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

@media (min-width: 1024px) {
  .blog-guides-container {
    padding: 0 32px;
  }
}

.blog-guides-header {
  max-width: 760px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.blog-guides-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.blog-guides-dash {
  display: inline-block;
  width: 28px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.blog-guides-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.blog-guides-heading {
  font-family: var(--font-heading);
  font-size: clamp(2rem, 3.6vw, 3rem);
  font-weight: 500;
  line-height: 1.16;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.blog-guides-intro {
  font-family: var(--font-ui);
  font-size: 1.0625rem;
  line-height: 1.72;
  color: var(--color-text-dark);
  opacity: 0.92;
  margin: 0;
  text-wrap: pretty;
}

.blog-guides-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  list-style: none;
  margin: 0;
  padding: 0;
}

@media (min-width: 768px) {
  .blog-guides-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }
}

.blog-guides-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  box-sizing: border-box;
  text-decoration: none;
  color: inherit;
  transition: border-color 200ms var(--ease-default), box-shadow 200ms var(--ease-default);
}

@media (hover: hover) {
  .blog-guides-card:hover {
    border-color: color-mix(in srgb, var(--color-accent) 42%, var(--color-border));
    box-shadow: var(--shadow-soft);
  }
}

.blog-guides-card:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

.blog-guides-category {
  font-family: var(--font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
}

.blog-guides-card-title {
  font-family: var(--font-heading);
  font-size: clamp(1.25rem, 2vw, 1.5rem);
  font-weight: 500;
  line-height: 1.3;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.blog-guides-card-excerpt {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  opacity: 0.9;
  margin: 0;
  text-wrap: pretty;
}

.blog-guides-meta {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  color: var(--color-muted);
  margin-top: auto;
}

.blog-guides-actions {
  display: flex;
  justify-content: center;
}

.blog-guides-view-all {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 22px;
  border-radius: 9999px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 500;
  text-decoration: none;
  transition: border-color 200ms var(--ease-default), background-color 200ms var(--ease-default);
}

@media (hover: hover) {
  .blog-guides-view-all:hover {
    background: var(--color-fill);
    border-color: var(--color-accent-strong);
  }
}

.blog-guides-view-all:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .blog-guides-card,
  .blog-guides-view-all {
    transition: none;
  }
}
`;

/**
 * Homepage internal links to every blog guide, so crawlers and readers can
 * reach each article directly from the strongest page on the site.
 */
export function BlogGuidesSection() {
  const { blogGuides } = en.landing;
  const articles = getAllArticles();

  return (
    <>
      <style>{BLOG_GUIDES_CSS}</style>
      <section
        id="birthday-surprise-guides"
        aria-labelledby="blog-guides-heading"
        className="blog-guides-section"
      >
        <div className="blog-guides-container">
          <header className="blog-guides-header">
            <div className="blog-guides-overline-row">
              <span className="blog-guides-dash" aria-hidden="true" />
              <p className="blog-guides-overline">{blogGuides.overline}</p>
            </div>
            <h2 id="blog-guides-heading" className="blog-guides-heading">
              {blogGuides.heading}
            </h2>
            <p className="blog-guides-intro">{blogGuides.intro}</p>
          </header>

          <ul className="blog-guides-grid">
            <li>
              <Link href="/new-year" className="blog-guides-card">
                <span className="blog-guides-category">Free · New Year</span>
                <h3 className="blog-guides-card-title">Free Happy New Year Surprise Link — Snowman, Card & Fireworks</h3>
                <p className="blog-guides-card-excerpt">Add your name, pick who it is for, and share a New Year wish link with snowfall, balloon pop and fireworks. Free, no sign-up.</p>
                <span className="blog-guides-meta">Free tool</span>
              </Link>
            </li>
            <li>
              <Link
                href="/long-distance-birthday-surprise"
                className="blog-guides-card"
              >
                <span className="blog-guides-category">
                  Long Distance Birthday
                </span>
                <h3 className="blog-guides-card-title">
                  Long Distance Birthday Surprise That Opens on Their
                  Birthday
                </h3>
                <p className="blog-guides-card-excerpt">
                  How the birthday-day unlock and always-open link work, what
                  the 365-day private keepsake includes, and how to order by
                  DM &lsquo;WISH&rsquo;.
                </p>
                <span className="blog-guides-meta">WishMint guide</span>
              </Link>
            </li>
            <li>
              <Link href="/birthday-surprise-for-girlfriend" className="blog-guides-card">
                <span className="blog-guides-category">For Girlfriend</span>
                <h3 className="blog-guides-card-title">Birthday Surprise for Girlfriend She Can Play With</h3>
                <p className="blog-guides-card-excerpt">Balloon-pop photos, a scratch-off secret, a promise wheel and a voice reply back — made from your memories together.</p>
                <span className="blog-guides-meta">WishMint guide</span>
              </Link>
            </li>
            <li>
              <Link href="/birthday-surprise-for-boyfriend" className="blog-guides-card">
                <span className="blog-guides-category">For Boyfriend</span>
                <h3 className="blog-guides-card-title">Birthday Surprise for Boyfriend He Will Actually Replay</h3>
                <p className="blog-guides-card-excerpt">Your photos, your voice and a letter in one private interactive film link he opens on his birthday.</p>
                <span className="blog-guides-meta">WishMint guide</span>
              </Link>
            </li>
            <li>
              <Link href="/birthday-surprise-for-best-friend" className="blog-guides-card">
                <span className="blog-guides-category">For Best Friend</span>
                <h3 className="blog-guides-card-title">Birthday Surprise for Best Friend, Full of Inside Jokes</h3>
                <p className="blog-guides-card-excerpt">The friendship archive, a secret only they get, and promises worth spinning for — in one private film link.</p>
                <span className="blog-guides-meta">WishMint guide</span>
              </Link>
            </li>
            {articles.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/blog/${article.slug}`}
                  className="blog-guides-card"
                >
                  <span className="blog-guides-category">
                    {article.category}
                  </span>
                  <h3 className="blog-guides-card-title">{article.title}</h3>
                  <p className="blog-guides-card-excerpt">
                    {article.excerpt}
                  </p>
                  <span className="blog-guides-meta">
                    {article.readingTime}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="blog-guides-actions">
            <Link href="/blog" className="blog-guides-view-all">
              {blogGuides.viewAll}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
