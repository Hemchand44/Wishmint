/*
 * ChooseSurpriseSection — homepage service list: one card per live
 * WishMint service so visitors can see everything and pick.
 * Only services that actually exist are listed (birthday, sorry and
 * valentine films + the three free surprises). Anniversary is NOT
 * listed: its film does not exist yet, so a card would strand users.
 * Server component, lazy-loaded card images, no client JS.
 */

const CSS = `
.choose-surprise {
  background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-blush) 45%, var(--color-bg) 100%);
  padding: 56px 20px 64px;
}
.choose-surprise-inner { max-width: 1080px; margin: 0 auto; text-align: center; }
.choose-surprise-overline {
  font-family: var(--font-ui);
  font-size: var(--type-ui-xs);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0 0 10px;
}
.choose-surprise-heading {
  font-family: var(--font-heading);
  font-size: clamp(1.6rem, 4.5vw, 2.3rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.2;
  text-wrap: balance;
  margin: 0 auto 10px;
  max-width: 620px;
}
.choose-surprise-sub {
  font-family: var(--font-ui);
  font-size: 0.98rem;
  line-height: 1.55;
  color: var(--color-ink-soft, var(--color-ink));
  margin: 0 auto 30px;
  max-width: 560px;
}
.choose-surprise-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  text-align: left;
}
@media (min-width: 820px) {
  .choose-surprise-grid { grid-template-columns: repeat(3, 1fr); gap: 18px; }
}
.choose-surprise-card {
  background: rgba(255, 253, 251, 0.96);
  border: 1px solid var(--color-border);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 12px 30px -16px rgba(143, 70, 80, 0.22);
  display: flex;
  flex-direction: column;
}
.choose-surprise-media { position: relative; }
.choose-surprise-media img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
.choose-surprise-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  font-family: var(--font-ui);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--color-accent-strong);
  color: #fff;
  box-shadow: 0 4px 12px -4px rgba(143, 70, 80, 0.55);
}
.choose-surprise-tag.is-free { background: #2e7d5b; }
.choose-surprise-body {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.choose-surprise-title {
  font-family: var(--font-heading);
  font-size: 1.08rem;
  font-weight: 600;
  color: var(--color-ink-strong);
  margin: 0 0 5px;
  line-height: 1.25;
}
.choose-surprise-line {
  font-family: var(--font-ui);
  font-size: 0.88rem;
  line-height: 1.45;
  color: var(--color-ink-soft, var(--color-ink));
  margin: 0 0 14px;
  flex: 1;
}
.choose-surprise-btn {
  font-family: var(--font-ui);
  font-size: 0.9rem;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  color: #fff;
  background: var(--color-accent-strong);
  border-radius: 999px;
  padding: 10px 14px;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.choose-surprise-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px -8px rgba(143, 70, 80, 0.6);
}
.choose-surprise-btn.is-free {
  background: #fff;
  color: #2e7d5b;
  border: 1.5px solid #2e7d5b;
}
@media (max-width: 480px) {
  .choose-surprise { padding: 44px 14px 52px; }
  .choose-surprise-body { padding: 12px 12px 14px; }
  .choose-surprise-title { font-size: 0.98rem; }
  .choose-surprise-line { font-size: 0.82rem; }
}
`;

type ServiceCard = {
  title: string;
  line: string;
  tag?: string;
  free?: boolean;
  href: string;
  cta: string;
  image: string;
  alt: string;
};

const CARDS: ServiceCard[] = [
  {
    title: "Birthday Film",
    line: "Photos, your voice and a letter in one private birthday film link.",
    href: "/studio",
    cta: "Make birthday film",
    image: "/service-cards/card-birthday.webp",
    alt: "Happy family celebrating around a birthday cake with balloons",
  },
  {
    title: "Sorry Film",
    line: "Say sorry with a film they play through, not a plain text.",
    tag: "₹49",
    href: "/studio?occasion=sorry",
    cta: "Make sorry film",
    image: "/service-cards/card-sorry.webp",
    alt: "Sad cute panda holding an apology letter among pink flowers",
  },
  {
    title: "Valentine Film",
    line: "A romantic film that ends with the big question for your Valentine.",
    tag: "₹49",
    href: "/studio?occasion=valentine",
    cta: "Make Valentine film",
    image: "/service-cards/card-valentine.webp",
    alt: "Shy cute panda holding a red heart among roses",
  },
  {
    title: "Free Valentine Surprise",
    line: "A free heart they fill with petals, with your secret line inside.",
    tag: "FREE",
    free: true,
    href: "/valentine",
    cta: "Send free surprise",
    image: "/service-cards/card-free-valentine.webp",
    alt: "A heart filled with pink petals beside a sealed envelope",
  },
  {
    title: "Free New Year Surprise",
    line: "A free Happy New Year link with a snowman, balloons and fireworks.",
    tag: "FREE",
    free: true,
    href: "/new-year",
    cta: "Send free surprise",
    image: "/service-cards/card-new-year.webp",
    alt: "Cute snowman with balloons and New Year fireworks",
  },
  {
    title: "Birthday Message Generator",
    line: "Free heartfelt birthday messages you can copy in seconds.",
    tag: "FREE",
    free: true,
    href: "/birthday-message-generator",
    cta: "Write a message",
    image: "/service-cards/card-message.webp",
    alt: "Handwritten birthday letter with balloons and flowers",
  },
];

export function ChooseSurpriseSection() {
  return (
    <section className="choose-surprise" aria-label="Choose your surprise">
      <style>{CSS}</style>
      <div className="choose-surprise-inner">
        <p className="choose-surprise-overline">Every WishMint surprise</p>
        <h2 className="choose-surprise-heading">Choose your surprise</h2>
        <p className="choose-surprise-sub">
          Films made from your photos, voice and letter — or a free surprise
          you can send right now. Pick what fits the moment.
        </p>
        <div className="choose-surprise-grid">
          {CARDS.map((card) => (
            <article key={card.title} className="choose-surprise-card">
              <div className="choose-surprise-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.alt}
                  loading="lazy"
                  decoding="async"
                  width={640}
                  height={480}
                />
                {card.tag ? (
                  <span
                    className={`choose-surprise-tag${card.free ? " is-free" : ""}`}
                  >
                    {card.tag}
                  </span>
                ) : null}
              </div>
              <div className="choose-surprise-body">
                <h3 className="choose-surprise-title">{card.title}</h3>
                <p className="choose-surprise-line">{card.line}</p>
                <a
                  className={`choose-surprise-btn${card.free ? " is-free" : ""}`}
                  href={card.href}
                >
                  {card.cta}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
