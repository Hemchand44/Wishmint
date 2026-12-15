"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import en from "@/lib/messages/en.json";
import { TRAIL_TUNING } from "@/lib/config/trail";
import { HeroDecorations } from "./HeroDecorations";

const CSS = `
.hero-section {
  position: relative;
  isolation: isolate;
  min-height: calc(100dvh - 64px + var(--trail-room));
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: calc(64px + 32px) max(24px, env(safe-area-inset-right, 0px)) 48px max(24px, env(safe-area-inset-left, 0px));
  padding-bottom: calc(48px + var(--trail-room));
  background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-blush) 55%, var(--color-bg) 100%);
  overflow: hidden;
  --trail-room: ${TRAIL_TUNING.bottomRoomMobile}px;
}

.hero-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr;
  align-items: center;
  gap: 40px;
}

@media (min-width: 1024px) {
  .hero-section {
    padding: calc(64px + 40px) max(32px, env(safe-area-inset-right, 0px)) calc(64px + var(--trail-room)) max(32px, env(safe-area-inset-left, 0px));
    --trail-room: ${TRAIL_TUNING.bottomRoomDesktop}px;
  }
  .hero-container {
    grid-template-columns: 1.05fr 0.95fr;
    gap: 48px;
  }
}

.hero-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
  position: relative;
  z-index: 2;
}

.hero-headline {
  font-family: var(--font-heading);
  font-weight: 500;
  font-size: clamp(2.25rem, 3.9vw, 3.5rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  margin: 0;
}

.hero-headline-lead {
  display: block;
  font-weight: 500;
  color: var(--color-ink-strong);
  text-wrap: balance;
}

.hero-headline-emphasis {
  display: block;
  font-style: italic;
  color: var(--color-accent);
  text-wrap: balance;
}

.hero-subtext {
  font-family: var(--font-ui);
  font-size: 1.125rem;
  line-height: 1.55;
  color: var(--color-text-dark);
  max-width: 34ch;
  text-wrap: balance;
  margin: 0;
}

.hero-cta-group {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  padding-top: 8px;
}

.hero-primary-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 28px;
  border-radius: 999px;
  background: var(--color-cta-bg);
  color: var(--color-cta-text);
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 500;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition-property: background-color, transform;
  transition-duration: 200ms;
  transition-timing-function: var(--ease-default);
}

.hero-primary-cta:hover {
  background: var(--color-cta-bg-hover);
  transform: translateY(-1px);
}

.hero-primary-cta:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

.hero-secondary-cta {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--color-text-dark);
  text-decoration: none;
  opacity: 0.8;
  transition: opacity 200ms var(--ease-default), color 200ms var(--ease-default);
}

.hero-secondary-cta:hover {
  opacity: 1;
  color: var(--color-ink-strong);
}

.hero-secondary-cta:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 4px;
}

.hero-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  position: relative;
  z-index: 1;
}

.hero-gift-image {
  width: 100%;
  height: auto;
  display: block;
  filter: drop-shadow(0 30px 50px rgba(168, 90, 100, 0.18));
  animation: heroFloat 9s ease-in-out infinite;
}

@keyframes heroFloat {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-gift-image {
    animation: none;
  }
  .hero-primary-cta {
    transition: none;
  }
  .hero-primary-cta:hover {
    transform: none;
  }
  .hero-secondary-cta {
    transition: none;
  }
}
`;

export function HeroSection({ backdrop }: { backdrop?: React.ReactNode }) {
  return (
    <>
      <style>{CSS}</style>
      <section aria-label="Hero" className="hero-section">
        <HeroDecorations />
        <div className="hero-container">
          <div className="hero-text">
            <h1 className="hero-headline">
              <span className="hero-headline-lead">
                {en.landing.hero.headlineLead}{" "}
              </span>
              <span className="hero-headline-emphasis">
                {en.landing.hero.headlineEmphasis}
              </span>
            </h1>

            <p className="hero-subtext">{en.landing.subtext}</p>

            <div className="hero-cta-group">
              <Link href="/studio" className="hero-primary-cta">
                <span>{en.landing.cta}</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                >
                  <path
                    d="M3.33334 8H12.6667M12.6667 8L8.00001 3.33333M12.6667 8L8.00001 12.6667"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <a href="#how-it-works" className="hero-secondary-cta">
                {en.landing.hero.secondaryCta}
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <Image
              src="/images/hero-gift.webp"
              alt={en.landing.hero.heroImageAlt}
              width={1536}
              height={1024}
              priority
              fetchPriority="high"
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="hero-gift-image"
              style={{ width: "100%", height: "auto" }}
            />
          </div>
        </div>
        {backdrop}
      </section>
    </>
  );
}
