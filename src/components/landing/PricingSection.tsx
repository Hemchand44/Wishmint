"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TIERS } from "@/lib/config/pricing";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import en from "@/lib/messages/en.json";

/* ── Feature line generators (from config, no hard-coded copy) ── */
function buildFeatures(tier: (typeof TIERS)[keyof typeof TIERS]): string[] {
  const lines: string[] = [];
  lines.push(`Up to ${tier.photos} photo${(tier.photos as number) !== 1 ? "s" : ""}`);
  lines.push(
    `${tier.themes === 1 ? "One theme" : `All ${tier.themes} themes`}`
  );
  if (tier.voice) lines.push("A voice note from you");
  if (tier.ai) lines.push("Help finding the words");
  if (tier.scheduled) lines.push("Scheduled delivery");
  if (tier.downloadKeepsake) lines.push("A keepsake to keep");
  lines.push(
    tier.linkDays === null
      ? "Link lives forever"
      : `Link active for ${tier.linkDays === 365 ? "a year" : `${tier.linkDays} days`}`
  );
  return lines;
}

/* ── Tier data ── */
const TIER_LIST = [
  {
    id: "basic" as const,
    tier: TIERS.basic,
    label: en.tiers.basic.label,
    cta: en.tiers.basic.cta,
    badge: null,
    isPrimary: false,
  },
  {
    id: "premium" as const,
    tier: TIERS.premium,
    label: en.tiers.premium.label,
    cta: en.tiers.premium.cta,
    badge: en.tiers.premium.badge,
    isPrimary: true,
  },
  {
    id: "deluxe" as const,
    tier: TIERS.deluxe,
    label: en.tiers.deluxe.label,
    cta: en.tiers.deluxe.cta,
    badge: null,
    isPrimary: false,
  },
];

/* ── FadeUp wrapper ── */
function FadeUp({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // If reduced motion, start visible so content is never hidden
  const [visible, setVisible] = useState(() => prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      const t = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(t);
    }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -80px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [prefersReduced]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: prefersReduced
          ? "none"
          : `opacity 600ms var(--ease-cinematic) ${delay}ms, transform 600ms var(--ease-cinematic) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ── PricingSection ── */
export function PricingSection() {
  return (
    <section
      aria-labelledby="pricing-heading"
      style={{
        background: "var(--color-bg)",
        paddingTop: "var(--space-24)",
        paddingBottom: "var(--space-24)",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        className="px-6 mx-auto"
        style={{ maxWidth: "1200px", marginBottom: "var(--space-16)" }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--color-accent)",
            opacity: 0.7,
            marginBottom: "var(--space-4)",
            margin: 0,
          }}
        >
          {en.landing.pricing.overline}
        </p>
        <h2
          id="pricing-heading"
          style={{
            fontFamily: "var(--font-display), serif",
            fontSize: "var(--type-display-lg)",
            fontWeight: 300,
            color: "var(--color-text-dark)",
            lineHeight: 1.15,
            margin: "var(--space-4) 0 0",
          }}
        >
          {en.landing.pricing.title}
        </h2>
      </div>

      {/* Tier grid */}
      <div
        className="px-6 mx-auto"
        style={{
          maxWidth: "1200px",
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "var(--space-6)",
          alignItems: "start",
        }}
      >
        {TIER_LIST.map((item, i) => (
          <FadeUp key={item.id} delay={i * 100}>
            <TierCard item={item} features={buildFeatures(item.tier)} />
          </FadeUp>
        ))}
      </div>

      {/* Pay once note */}
      <p
        className="px-6 mx-auto"
        style={{
          maxWidth: "1200px",
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-sm)",
          color: "var(--color-text-dark)",
          opacity: 0.35,
          marginTop: "var(--space-12)",
          letterSpacing: "0.04em",
        }}
      >
        {en.landing.pricingNote}
      </p>

      {/* Mobile styles */}
      <style>{`
        @media (max-width: 767px) {
          #pricing-grid {
            grid-template-columns: 1fr !important;
            gap: var(--space-8) !important;
          }
          .pricing-primary-card {
            order: -1;
          }
        }
      `}</style>
    </section>
  );
}

/* ── TierCard ── */
function TierCard({
  item,
  features,
}: {
  item: (typeof TIER_LIST)[number];
  features: string[];
}) {
  const prefersReduced = useReducedMotion();
  const isPrimary = item.isPrimary;

  const cardStyle: React.CSSProperties = isPrimary
    ? {
        background: "var(--color-surface)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-12) var(--space-8)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-6)",
        // Slightly taller via more padding and a subtle box shadow
        boxShadow: "0 24px 72px rgba(0,0,0,0.55)",
        position: "relative",
        // Overlaps sibling cards on desktop
        marginTop: "-var(--space-8)",
        zIndex: 2,
        transform: "translateY(-12px)",
      }
    : {
        background: "transparent",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--color-border)",
        padding: "var(--space-10, 40px) var(--space-8)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-6)",
        position: "relative",
        zIndex: 1,
      };

  const priceColor = isPrimary
    ? "var(--color-text-light)"
    : "var(--color-text-dark)";
  const labelColor = isPrimary
    ? "var(--color-muted)"
    : "var(--color-text-dark)";
  const featureColor = isPrimary
    ? "var(--color-text-light)"
    : "var(--color-text-dark)";

  return (
    <article
      aria-label={`${item.label} plan`}
      className={isPrimary ? "pricing-primary-card" : ""}
      style={cardStyle}
    >
      {/* Most chosen — quiet, no badge */}
      {item.badge && (
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "var(--color-accent)",
            opacity: 0.75,
            margin: 0,
          }}
        >
          {item.badge}
        </p>
      )}

      {/* Tier label */}
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-sm)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: labelColor,
          opacity: isPrimary ? 0.55 : 0.45,
          margin: 0,
        }}
      >
        {item.label}
      </p>

      {/* Price — large serif */}
      <p
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "clamp(3rem, 7vw, 4.5rem)",
          fontWeight: 300,
          lineHeight: 1,
          color: priceColor,
          margin: 0,
          letterSpacing: "-0.02em",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-md)",
            fontWeight: 400,
            verticalAlign: "0.65em",
            opacity: 0.6,
            marginRight: "2px",
          }}
        >
          ₹
        </span>
        {item.tier.price}
      </p>

      {/* Divider */}
      <div
        aria-hidden="true"
        style={{
          width: "40px",
          height: "1px",
          background: isPrimary
            ? "var(--color-muted)"
            : "var(--color-accent)",
          opacity: isPrimary ? 0.3 : 0.3,
        }}
      />

      {/* Features */}
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-3)",
          flex: 1,
        }}
      >
        {features.map((f) => (
          <li
            key={f}
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-md)",
              lineHeight: 1.5,
              color: featureColor,
              opacity: isPrimary ? 0.65 : 0.5,
            }}
          >
            {f}
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Link
        href={`/studio?tier=${item.id}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "9999px",
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-md)",
          fontWeight: 500,
          letterSpacing: "0.02em",
          minHeight: "52px",
          padding: "14px 24px",
          textDecoration: "none",
          transition: prefersReduced
            ? "none"
            : "background 220ms var(--ease-default), transform 220ms var(--ease-default), box-shadow 220ms var(--ease-default)",
          ...(isPrimary
            ? {
                background: "var(--color-accent)",
                color: "var(--color-bg)",
                boxShadow: "0 4px 24px rgba(183,110,121,0.35)",
              }
            : {
                background: "transparent",
                color: "var(--color-text-dark)",
                border: "1px solid var(--color-border)",
              }),
        }}
        onMouseEnter={(e) => {
          if (prefersReduced) return;
          const el = e.currentTarget as HTMLElement;
          if (isPrimary) {
            el.style.background = "var(--color-accent-hover)";
            el.style.transform = "translateY(-2px)";
            el.style.boxShadow = "0 8px 32px rgba(183,110,121,0.45)";
          } else {
            el.style.borderColor = "var(--color-accent)";
            el.style.opacity = "0.85";
          }
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget as HTMLElement;
          if (isPrimary) {
            el.style.background = "var(--color-accent)";
            el.style.transform = "translateY(0)";
            el.style.boxShadow = "0 4px 24px rgba(183,110,121,0.35)";
          } else {
            el.style.borderColor = "";
            el.style.opacity = "";
          }
        }}
      >
        {item.cta}
      </Link>
    </article>
  );
}
