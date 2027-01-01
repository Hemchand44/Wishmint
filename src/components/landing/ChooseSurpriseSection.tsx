/*
 * ChooseSurpriseSection — homepage service list: one card per live
 * WishMint service so visitors can see everything and pick.
 * Layout is 3 + 3: paid row (birthday film, sorry film, anniversary
 * surprise) over free row (free valentine film, free New Year, free
 * message generator) — one Valentine card only. The anniversary card
 * links to the /anniversary-surprise page, not Studio: the anniversary
 * film does not exist in Studio yet, so sending users there would
 * strand them.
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
.choose-surprise-rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.choose-surprise-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  text-align: left;
}
/* 3 + 3: paid row on top, free row below, both full width. */
.choose-surprise-grid > .choose-surprise-card:last-child {
  grid-column: 1 / -1;
  width: calc(50% - 6px);
  justify-self: center;
}
@media (min-width: 820px) {
  .choose-surprise-rows { gap: 18px; }
  .choose-surprise-grid { gap: 18px; }
  .choose-surprise-grid { grid-template-columns: repeat(3, 1fr); }
  .choose-surprise-grid > .choose-surprise-card:last-child {
    grid-column: auto;
    width: auto;
    justify-self: stretch;
  }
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
    image: "/service-cards/card-birthday-family.webp",
    alt: "Happy family celebrating around a birthday cake with balloons",
  },
  {
    title: "Sorry Film",
    line: "Say sorry with a film they play through, not a plain text.",
    href: "/studio?occasion=sorry",
    cta: "Make sorry film",
    image: "/service-cards/card-sorry.webp",
    alt: "Sad cute panda holding an apology letter among pink flowers",
  },
  {
    title: "Anniversary Surprise",
    line: "Your year together in one private film link, from your photos and voice.",
    href: "/anniversary-surprise",
    cta: "See anniversary surprise",
    image: "/service-cards/card-anniversary-couple.webp",
    alt: "Happy couple looking at polaroid photos of their memories among roses and fairy lights",
  },
  {
    title: "Valentine Film",
    line: "A free romantic film from your photos and voice, ending with the big question.",
    free: true,
    href: "/studio?occasion=valentine",
    cta: "Make free Valentine film",
    image: "/service-cards/card-valentine.webp",
    alt: "Shy cute panda holding a red heart among roses",
  },
  {
    title: "Free New Year Surprise",
    line: "A free Happy New Year link with a snowman, balloons and fireworks.",
    free: true,
    href: "/new-year",
    cta: "Send free surprise",
    image: "/service-cards/card-new-year.webp",
    alt: "Cute snowman with balloons and New Year fireworks",
  },
  {
    title: "Birthday Message Generator",
    line: "Free heartfelt birthday messages you can copy in seconds.",
    free: true,
    href: "/birthday-message-generator",
    cta: "Write a message",
    image: "/service-cards/card-message.webp",
    alt: "Handwritten birthday letter with balloons and flowers",
  },
];

const PAID_CARDS = CARDS.filter((card) => !card.free);
const FREE_CARDS = CARDS.filter((card) => card.free);

function ServiceCardView({ card }: { card: ServiceCard }) {
  return (
    <article className="choose-surprise-card">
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
  );
}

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
        <div className="choose-surprise-rows">
          <div className="choose-surprise-grid choose-surprise-grid-paid">
            {PAID_CARDS.map((card) => (
              <ServiceCardView key={card.title} card={card} />
            ))}
          </div>
          <div className="choose-surprise-grid choose-surprise-grid-free">
            {FREE_CARDS.map((card) => (
              <ServiceCardView key={card.title} card={card} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
