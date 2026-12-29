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


.hero-whatsapp-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 52px;
  padding: 0 24px;
  border-radius: 999px;
  border: 1.5px solid #128c7e;
  color: #0b6b5e;
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition-property: background-color, transform;
  transition-duration: 200ms;
  transition-timing-function: var(--ease-default);
}
.hero-whatsapp-cta:hover { background: rgba(37, 211, 102, 0.12); transform: translateY(-1px); }
.hero-whatsapp-cta:focus-visible { outline: 2px solid #128c7e; outline-offset: 3px; }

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
  
.hero-whatsapp-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 52px;
  padding: 0 24px;
  border-radius: 999px;
  border: 1.5px solid #128c7e;
  color: #0b6b5e;
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition-property: background-color, transform;
  transition-duration: 200ms;
  transition-timing-function: var(--ease-default);
}
.hero-whatsapp-cta:hover { background: rgba(37, 211, 102, 0.12); transform: translateY(-1px); }
.hero-whatsapp-cta:focus-visible { outline: 2px solid #128c7e; outline-offset: 3px; }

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
              <a
                href="https://wa.me/919795381078?text=Hi%20WishMint!%20I%20want%20to%20order%20a%20birthday%20surprise%20film."
                target="_blank"
                rel="noopener noreferrer"
                className="hero-whatsapp-cta"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#128c7e" aria-hidden="true" style={{ flexShrink: 0 }}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                <span>Order on WhatsApp</span>
              </a>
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
