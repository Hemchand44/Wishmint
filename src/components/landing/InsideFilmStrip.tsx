import en from "@/lib/messages/en.json";

/*
 * InsideFilmStrip — compact teaser for the interactive film activities.
 * Deliberately short: one heading + four small cards (2×2 on mobile,
 * 4 across on desktop) so the homepage scroll barely grows. Server
 * component, no client JS, no images.
 */

const CSS = `
.inside-film {
  background: linear-gradient(180deg, #FCCDBC 0%, var(--color-bg-blush) 55%, var(--color-bg) 100%);
  padding: 8px 20px 56px;
}
.inside-film-inner { max-width: 1080px; margin: 0 auto; text-align: center; }
.inside-film-overline {
  font-family: var(--font-ui);
  font-size: var(--type-ui-xs);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0 0 10px;
}
.inside-film-heading {
  font-family: var(--font-heading);
  font-size: clamp(1.5rem, 4vw, 2.1rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.2;
  text-wrap: balance;
  margin: 0 auto 26px;
  max-width: 560px;
}
.inside-film-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  text-align: left;
}
@media (min-width: 820px) {
  .inside-film-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; }
}
.inside-film-card {
  background: rgba(255, 253, 251, 0.92);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 18px 16px;
  box-shadow: 0 10px 28px -14px rgba(143, 70, 80, 0.16);
}
.inside-film-icon { font-size: 1.6rem; line-height: 1; display: block; margin-bottom: 10px; }
.inside-film-title {
  font-family: var(--font-heading);
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--color-ink-strong);
  margin: 0 0 5px;
}
.inside-film-body {
  font-family: var(--font-ui);
  font-size: 0.86rem;
  line-height: 1.45;
  color: var(--color-ink-soft, var(--color-ink));
  margin: 0;
}
`;

export function InsideFilmStrip() {
  const copy = en.landing.insideFilm;
  return (
    <section className="inside-film" aria-label={copy.overline}>
      <style>{CSS}</style>
      <div className="inside-film-inner">
        <p className="inside-film-overline">{copy.overline}</p>
        <h2 className="inside-film-heading">{copy.heading}</h2>
        <div className="inside-film-grid">
          {copy.items.map((item) => (
            <article key={item.title} className="inside-film-card">
              <span className="inside-film-icon" aria-hidden="true">
                {item.icon}
              </span>
              <h3 className="inside-film-title">{item.title}</h3>
              <p className="inside-film-body">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
