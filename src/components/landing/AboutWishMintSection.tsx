import Link from "next/link";
import en from "@/lib/messages/en.json";

const ABOUT_CSS = `
.about-guide-section {
  background: linear-gradient(
    180deg,
    var(--color-bg) 0%,
    var(--color-bg-blush) 52%,
    var(--color-bg) 100%
  );
  padding-top: var(--space-20);
  padding-bottom: var(--space-20);
  position: relative;
  overflow-x: clip;
}

.about-guide-container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

@media (min-width: 1024px) {
  .about-guide-container {
    padding: 0 32px;
  }
}

.about-guide-header {
  max-width: 760px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.about-guide-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.about-guide-dash {
  display: inline-block;
  width: 28px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.about-guide-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.about-guide-heading {
  font-family: var(--font-heading);
  font-size: clamp(2rem, 3.6vw, 3rem);
  font-weight: 500;
  line-height: 1.16;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.about-guide-intro {
  font-family: var(--font-ui);
  font-size: 1.0625rem;
  line-height: 1.72;
  color: var(--color-text-dark);
  opacity: 0.92;
  margin: 0;
  text-wrap: pretty;
}

.about-guide-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 768px) {
  .about-guide-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 28px;
  }
}

.about-guide-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 28px 24px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: border-color 200ms var(--ease-default), box-shadow 200ms var(--ease-default);
}

@media (hover: hover) {
  .about-guide-card:hover {
    border-color: color-mix(in srgb, var(--color-accent) 42%, var(--color-border));
    box-shadow: var(--shadow-soft);
  }
}

@media (min-width: 1024px) {
  .about-guide-card {
    padding: 32px;
  }
}

.about-guide-card-title {
  font-family: var(--font-heading);
  font-size: clamp(1.375rem, 2.2vw, 1.625rem);
  font-weight: 500;
  line-height: 1.25;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.about-guide-card-body {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.72;
  color: var(--color-text-dark);
  opacity: 0.9;
  margin: 0;
  text-wrap: pretty;
}

.about-guide-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 16px;
}

.about-guide-primary-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 26px;
  border-radius: 9999px;
  background: var(--color-cta-bg);
  color: var(--color-cta-text);
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 500;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: background-color 200ms var(--ease-default), transform 200ms var(--ease-default);
}

.about-guide-secondary-cta {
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
  .about-guide-primary-cta:hover {
    background: var(--color-cta-bg-hover);
    transform: translateY(-1px);
  }
  .about-guide-secondary-cta:hover {
    background: var(--color-fill);
    border-color: var(--color-accent-strong);
  }
}

.about-guide-primary-cta:focus-visible,
.about-guide-secondary-cta:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .about-guide-card,
  .about-guide-primary-cta,
  .about-guide-secondary-cta {
    transition: none;
  }
  .about-guide-primary-cta:hover {
    transform: none;
  }
}
`;

/** Editorial overview of WishMint and long distance birthday surprise features for homepage SEO. */
export function AboutWishMintSection() {
  const { aboutTool } = en.landing;

  return (
    <>
      <style>{ABOUT_CSS}</style>
      <section
        id="long-distance-birthday-guide"
        aria-labelledby="about-wishmint-heading"
        className="about-guide-section"
      >
        <div className="about-guide-container">
          <header className="about-guide-header">
            <div className="about-guide-overline-row">
              <span className="about-guide-dash" aria-hidden="true" />
              <p className="about-guide-overline">{aboutTool.overline}</p>
            </div>
            <h2 id="about-wishmint-heading" className="about-guide-heading">
              {aboutTool.heading}
            </h2>
            <p className="about-guide-intro">{aboutTool.intro}</p>
          </header>

          <div className="about-guide-grid">
            {aboutTool.cards.map((card) => (
              <article key={card.title} className="about-guide-card">
                <h3 className="about-guide-card-title">{card.title}</h3>
                {card.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className="about-guide-card-body">
                    {paragraph}
                  </p>
                ))}
              </article>
            ))}
          </div>

          <div className="about-guide-actions">
            <Link href="/studio" className="about-guide-primary-cta">
              {aboutTool.primaryCta}
            </Link>
            <Link href="/p/aarav" className="about-guide-secondary-cta">
              {aboutTool.secondaryCta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
