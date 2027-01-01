"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import en from "@/lib/messages/en.json";

const emptySubscribe = () => () => { };

const CSS = `
.footer-root {
  background: var(--color-bg-blush);
  padding-top: 52px;
  padding-bottom: 32px;
  position: relative;
  overflow: hidden;
}

.footer-container {
  width: 100%;
  max-width: 1200px;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 0 max(24px, env(safe-area-inset-right, 0px)) 0 max(24px, env(safe-area-inset-left, 0px));
}

@media (min-width: 1024px) {
  .footer-container {
    padding: 0 max(32px, env(safe-area-inset-right, 0px)) 0 max(32px, env(safe-area-inset-left, 0px));
  }
}

/* ── Main Grid ── */
.footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
}

@media (min-width: 640px) and (max-width: 1023px) {
  .footer-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 32px 24px;
  }
  .footer-brand-col {
    grid-column: span 4;
    max-width: 480px;
  }
}

@media (min-width: 1024px) {
  .footer-grid {
    grid-template-columns: 1.9fr 0.85fr 1.55fr 1.15fr 0.95fr;
    gap: 40px;
    align-items: start;
  }
  .footer-brand-col {
    grid-column: span 1;
  }
}

/* ── Left Column: Brand Logo, Tagline & Social Icons ── */
.footer-brand-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 380px;
}

.footer-brand {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 2.5vw, 2rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--color-ink-strong);
  text-decoration: none;
  width: fit-content;
  transition: color 200ms var(--ease-default);
}

.footer-brand-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-accent);
  margin-left: 2px;
  vertical-align: baseline;
}

@media (hover: hover) {
  .footer-brand:hover {
    color: var(--color-accent-strong);
  }
}

.footer-tagline {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  opacity: 0.88;
  margin: 0;
  text-wrap: pretty;
}

.footer-social-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.footer-social-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  color: var(--color-text-dark);
  text-decoration: none;
  box-shadow: 0 1px 3px rgba(168, 90, 100, 0.06);
  transition:
    background-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
    color 220ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 220ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) {
  .footer-social-btn:hover {
    background: var(--color-fill);
    border-color: color-mix(in srgb, var(--color-accent) 55%, var(--color-line));
    color: var(--color-accent-strong);
    box-shadow: 0 4px 12px rgba(168, 90, 100, 0.16), 0 1px 2px rgba(236, 194, 84, 0.2);
    transform: translateY(-2px);
  }
}

.footer-social-btn:focus-visible,
.footer-brand:focus-visible,
.footer-nav-link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 6px;
}

.footer-social-btn:focus-visible {
  border-radius: 50%;
}

/* ── Nav Columns: Explore, Surprises, Support & Contact, Legal ── */
.footer-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-col-title {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-ink-strong);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer-col-dash {
  display: inline-block;
  width: 14px;
  height: 1.5px;
  background: var(--color-accent);
  border-radius: 1px;
}

.footer-nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.footer-nav-link {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.35;
  color: var(--color-text-dark);
  opacity: 0.88;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  width: fit-content;
  position: relative;
  transition:
    opacity 200ms var(--ease-default),
    color 200ms var(--ease-default),
    transform 200ms var(--ease-default);
}

@media (hover: hover) {
  .footer-nav-link:hover {
    opacity: 1;
    color: var(--color-accent-strong);
    transform: translateX(4px);
  }
}

/* ── Bottom Section: Hairline Gradient Divider & Copyright ── */
.footer-bottom-divider {
  margin-top: 36px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--color-line) 15%,
    color-mix(in srgb, var(--color-accent) 30%, var(--color-line)) 50%,
    var(--color-line) 85%,
    transparent 100%
  );
}

.footer-bottom {
  padding-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.footer-copyright {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-muted);
  margin: 0;
}

.footer-bottom-note {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-muted);
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.footer-lock-icon {
  color: var(--color-accent);
  flex-shrink: 0;
}

@media (max-width: 639px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
    gap: 28px 20px;
  }
  .footer-brand-col {
    grid-column: span 2;
  }
  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .footer-social-btn,
  .footer-nav-link {
    transition: none !important;
    transform: none !important;
  }
}
`;

export function LandingFooter() {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => null
  );

  return (
    <>
      <style>{CSS}</style>
      <footer aria-label="Site footer" className="footer-root">
        <div className="footer-container">
          <div className="footer-grid">
            {/* ── 1. Left Column: Logo, Tagline & Social Icons ── */}
            <div className="footer-brand-col">
              <Link href="/" aria-label="WishMint — home" className="footer-brand">
                <span>wishmint</span>
                <span className="footer-brand-dot" aria-hidden="true" />
              </Link>
              <p className="footer-tagline">
                {en.landing.footer.tagline}
              </p>
              <div className="footer-social-row" aria-label="Social media links">
                <a
                  href={en.landing.footer.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WishMint on Instagram"
                  className="footer-social-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent("Check out WishMint for creating digital birthday surprises: https://wishmint.in")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share WishMint on WhatsApp"
                  className="footer-social-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                </a>
                <a
                  href={`mailto:${en.landing.footer.contact}`}
                  aria-label="Email WishMint"
                  className="footer-social-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </a>
              </div>
            </div>

            {/* ── 2. Column: Explore ── */}
            <div className="footer-col">
              <h3 className="footer-col-title">
                <span className="footer-col-dash" aria-hidden="true" />
                Explore
              </h3>
              <ul className="footer-nav-list">
                <li>
                  <Link href="/studio" className="footer-nav-link">
                    Create their surprise
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="footer-nav-link">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="/#pricing" className="footer-nav-link">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="footer-nav-link">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="footer-nav-link">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>

            {/* ── 3. Column: Surprises ── */}
            <div className="footer-col">
              <h3 className="footer-col-title">
                <span className="footer-col-dash" aria-hidden="true" />
                Surprises
              </h3>
              <ul className="footer-nav-list">
                <li>
                  <Link
                    href="/long-distance-birthday-surprise"
                    className="footer-nav-link"
                  >
                    Long distance birthday surprise
                  </Link>
                </li>
                <li>
                  <Link
                    href="/birthday-surprise-for-girlfriend"
                    className="footer-nav-link"
                  >
                    Birthday surprise for girlfriend
                  </Link>
                </li>
                <li>
                  <Link
                    href="/birthday-surprise-for-boyfriend"
                    className="footer-nav-link"
                  >
                    Birthday surprise for boyfriend
                  </Link>
                </li>
                <li>
                  <Link
                    href="/birthday-surprise-for-best-friend"
                    className="footer-nav-link"
                  >
                    Birthday surprise for best friend
                  </Link>
                </li>
                <li>
                  <Link
                    href="/anniversary-surprise"
                    className="footer-nav-link"
                  >
                    Anniversary surprise
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sorry-surprise"
                    className="footer-nav-link"
                  >
                    Sorry surprise
                  </Link>
                </li>
                <li>
                  <Link href="/valentine" className="footer-nav-link">
                    Free Valentine surprise
                  </Link>
                </li>
                <li>
                  <Link
                    href="/birthday-message-generator"
                    className="footer-nav-link"
                  >
                    Birthday message generator
                  </Link>
                </li>
              </ul>
            </div>

            {/* ── 4. Column: Support & Contact ── */}
            <div className="footer-col">
              <h3 className="footer-col-title">
                <span className="footer-col-dash" aria-hidden="true" />
                Support & Contact
              </h3>
              <ul className="footer-nav-list">
                <li>
                  <Link href="/contact" className="footer-nav-link">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <a href={`mailto:${en.landing.footer.contact}`} className="footer-nav-link">
                    {en.landing.footer.contact}
                  </a>
                </li>
                <li>
                  <Link href="/#faq" className="footer-nav-link">
                    Help & Questions
                  </Link>
                </li>
              </ul>
            </div>

            {/* ── 5. Column: Legal ── */}
            <div className="footer-col">
              <h3 className="footer-col-title">
                <span className="footer-col-dash" aria-hidden="true" />
                Legal
              </h3>
              <ul className="footer-nav-list">
                <li>
                  <Link href="/privacy" className="footer-nav-link">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="footer-nav-link">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/refund" className="footer-nav-link">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* ── Bottom Section: Hairline Gradient Divider & Copyright ── */}
          <div className="footer-bottom-divider" aria-hidden="true" />
          <div className="footer-bottom">
            <p className="footer-copyright">
              &copy; {year !== null ? year : ""} {en.landing.footer.brandName}. {en.landing.footer.allRightsReserved}
            </p>
            <p className="footer-bottom-note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="footer-lock-icon" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              {en.landing.footer.privacyNote}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
