"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TIERS } from "@/lib/config/pricing";
import {
  OFFER_LABEL,
  OFFER_PRICE,
  LIST_PRICE,
  OFFER_ENDS_AT,
  DISCOUNT_PERCENT,
} from "@/lib/config/offer";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import en from "@/lib/messages/en.json";

/* ── Feature line generators (from config, no hard-coded copy) ── */
function buildFeatures(tier: (typeof TIERS)[keyof typeof TIERS]): string[] {
  const lines: string[] = [];
  lines.push(
    en.landing.pricing.photosFeature.replace("{count}", String(tier.photos))
  );
  lines.push(
    tier.themes === 1
      ? en.landing.pricing.oneThemeFeature
      : en.landing.pricing.allThemesFeature.replace(
          "{count}",
          String(tier.themes)
        )
  );
  if (tier.voice) lines.push(en.landing.pricing.voiceFeature);
  if (tier.song) lines.push(en.landing.pricing.songFeature);
  if (tier.ai) lines.push(en.landing.pricing.aiFeature);
  if (tier.scheduled) lines.push(en.landing.pricing.scheduledFeature);
  if (tier.downloadKeepsake) lines.push(en.landing.pricing.keepsakeFeature);
  lines.push(
    tier.linkDays === null
      ? en.landing.pricing.linkForeverFeature
      : tier.linkDays === 365
      ? en.landing.pricing.linkYearFeature
      : en.landing.pricing.linkDaysFeature.replace(
          "{days}",
          String(tier.linkDays)
        )
  );
  return lines;
}

/* ── FadeUp wrapper ── */
function FadeUp({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);

  const [animState, setAnimState] = useState<"visible" | "hidden" | "idle">(
    "idle"
  );

  useEffect(() => {
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setAnimState("visible"), 0);
      return () => clearTimeout(t);
    }

    const el = innerRef.current;
    if (!el) {
      const t = setTimeout(() => setAnimState("visible"), 0);
      return () => clearTimeout(t);
    }

    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight && rect.bottom > 0;
    if (alreadyVisible) {
      const t = setTimeout(() => setAnimState("visible"), 0);
      return () => clearTimeout(t);
    }

    setAnimState("hidden");

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimState("visible");
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px 0px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [prefersReduced]);

  const isHidden = animState === "hidden";

  return (
    <div
      ref={innerRef}
      style={{
        opacity: isHidden ? 0 : 1,
        transform: isHidden ? "translateY(24px)" : "translateY(0)",
        transition:
          animState === "idle" || prefersReduced
            ? "none"
            : `opacity 600ms var(--ease-cinematic) ${delay}ms, transform 600ms var(--ease-cinematic) ${delay}ms`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
      }}
    >
      {children}
    </div>
  );
}

/* ── SinglePlanCard ── */
function SinglePlanCard({
  plan,
  features,
}: {
  plan: (typeof TIERS)[keyof typeof TIERS];
  features: string[];
}) {
  const prefersReduced = useReducedMotion();

  /*
   * Contrast-safe colours on cream surface (#F7F2EA):
   *   --color-accent-hover (#9C5A64) ≈ 5.1:1  ✓  (rose text)
   *   --color-muted-dark   (#5C5652) ≈ 5.3:1  ✓  (grey text)
   *   --color-text-light   (#1A1A1A) ≈ 14.5:1 ✓  (dark text)
   */
  const priceColor = "var(--color-text-light)";
  const labelColor = "var(--color-muted-dark)";
  const featureColor = "var(--color-muted-dark)";
  const badgeColor = "var(--color-accent-hover)";

  return (
    <article
      aria-label={`${plan.label} plan`}
      style={{
        background: "var(--color-surface)",
        borderRadius: "var(--radius-lg)",
        padding: "clamp(32px, 6vw, 48px) clamp(20px, 5vw, 32px)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-6)",
        boxShadow: "0 24px 72px rgba(0,0,0,0.55)",
        position: "relative",
        maxWidth: "520px",
        width: "100%",
        boxSizing: "border-box",
        zIndex: 2,
      }}
    >
      {/* Eyebrow: Offer label and optional ends-at date */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "var(--space-2)",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: badgeColor,
            fontWeight: 600,
            margin: 0,
          }}
        >
          {OFFER_LABEL}
        </p>
        {OFFER_ENDS_AT && (
          <span
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              letterSpacing: "0.04em",
              color: labelColor,
              opacity: 0.8,
            }}
          >
            {en.landing.pricing.endsOn.replace("{date}", OFFER_ENDS_AT)}
          </span>
        )}
      </div>

      {/* Plan label */}
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-sm)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: labelColor,
          fontWeight: 600,
          margin: 0,
        }}
      >
        {plan.label}
      </p>

      {/* Price row */}
      <div>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: "var(--space-3)",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-display), serif",
              fontSize: "clamp(3.25rem, 8vw, 4.75rem)",
              fontWeight: 300,
              lineHeight: 1,
              color: priceColor,
              margin: 0,
              letterSpacing: "-0.02em",
              fontVariantNumeric: "lining-nums",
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
            {OFFER_PRICE}
          </p>

          <span
            style={{
              display: "inline-flex",
              alignItems: "baseline",
              gap: "var(--space-2)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-display), serif",
                fontSize: "clamp(1.5rem, 4vw, 2rem)",
                fontWeight: 300,
                color: labelColor,
                textDecoration: "line-through",
                opacity: 0.55,
                fontVariantNumeric: "lining-nums",
              }}
              aria-hidden="true"
            >
              ₹{LIST_PRICE}
            </span>
            <span className="sr-only">
              {en.landing.pricing.normalPrice.replace(
                "{price}",
                String(LIST_PRICE)
              )}
            </span>

            <span
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                fontWeight: 600,
                letterSpacing: "0.04em",
                color: badgeColor,
                background: "rgba(183, 110, 121, 0.12)",
                padding: "2px 8px",
                borderRadius: "999px",
                alignSelf: "center",
              }}
            >
              {en.landing.pricing.savePercent.replace(
                "{percent}",
                String(DISCOUNT_PERCENT)
              )}
            </span>
          </span>
        </div>

        {/* One-time payment note */}
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: labelColor,
            opacity: 0.75,
            margin: "var(--space-2) 0 0",
            letterSpacing: "0.02em",
          }}
        >
          {en.landing.pricing.oneTimePayment}
        </p>
      </div>

      {/* Divider */}
      <div
        aria-hidden="true"
        style={{
          width: "40px",
          height: "1px",
          background: "var(--color-muted)",
          opacity: 0.3,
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
            }}
          >
            {f}
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Link
        href="/studio"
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
          padding: "14px 28px",
          textDecoration: "none",
          background: "var(--color-accent)",
          color: "var(--color-bg)",
          boxShadow: "0 4px 24px rgba(183,110,121,0.35)",
          transition: prefersReduced
            ? "none"
            : "background 220ms var(--ease-default), transform 220ms var(--ease-default), box-shadow 220ms var(--ease-default)",
        }}
        onMouseEnter={(e) => {
          if (prefersReduced) return;
          const el = e.currentTarget as HTMLElement;
          el.style.background = "var(--color-accent-hover)";
          el.style.transform = "translateY(-2px)";
          el.style.boxShadow = "0 8px 32px rgba(183,110,121,0.45)";
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget as HTMLElement;
          el.style.background = "var(--color-accent)";
          el.style.transform = "translateY(0)";
          el.style.boxShadow = "0 4px 24px rgba(183,110,121,0.35)";
        }}
      >
        {plan.cta}
      </Link>
    </article>
  );
}

/* ── PricingSection ── */
export function PricingSection() {
  const plan = TIERS.standard;
  const features = buildFeatures(plan);

  return (
    <section
      aria-labelledby="pricing-heading"
      style={{
        background: "var(--color-bg)",
        paddingTop: "var(--space-24)",
        paddingBottom: "var(--space-24)",
        overflow: "hidden",
        /* Ensure heading clears the 64px fixed nav on anchor navigation */
        scrollMarginTop: "72px",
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

      {/* Single centered plan card */}
      <div
        className="px-6 mx-auto"
        style={{
          maxWidth: "1200px",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <FadeUp>
          <SinglePlanCard plan={plan} features={features} />
        </FadeUp>
      </div>

      {/* Pay once note */}
      <p
        className="px-6 mx-auto text-center"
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
    </section>
  );
}
