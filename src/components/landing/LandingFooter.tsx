"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import en from "@/lib/messages/en.json";

const emptySubscribe = () => () => {};

const CSS = `
.footer-root {
  background: var(--color-bg-blush);
  border-top: 1px solid var(--color-line);
  padding-top: var(--space-12);
  padding-bottom: var(--space-12);
  overflow: hidden;
}

.footer-container {
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 0 max(24px, env(safe-area-inset-right, 0px)) 0 max(24px, env(safe-area-inset-left, 0px));
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

@media (min-width: 1024px) {
  .footer-container {
    max-width: 1200px;
    padding: 0 max(32px, env(safe-area-inset-right, 0px)) 0 max(32px, env(safe-area-inset-left, 0px));
  }
}

.footer-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-6);
}

.footer-brand {
  flex-shrink: 0;
  white-space: nowrap;
  font-family: var(--font-heading);
  font-size: 1.6rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--color-ink-strong);
  text-decoration: none;
}

.footer-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-6);
}

.footer-link {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  color: var(--color-text-dark);
  opacity: 0.85;
  text-decoration: none;
  letter-spacing: 0.02em;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  transition: opacity 200ms var(--ease-default), text-decoration-color 200ms var(--ease-default);
}

@media (hover: hover) {
  .footer-link:hover {
    opacity: 1;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

.footer-link:focus-visible,
.footer-brand:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 4px;
}

.footer-privacy-note {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-muted);
  margin: 0;
  letter-spacing: 0.02em;
}

.footer-copyright {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-muted);
  margin: 0;
  letter-spacing: 0.04em;
}

@media (max-width: 639px) {
  .footer-container {
    text-align: center;
    align-items: center;
  }
  .footer-top-row {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-4);
  }
  .footer-links {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0;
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
          {/* Top row: brand on left, links on right */}
          <div className="footer-top-row">
            <Link
              href="/"
              aria-label="WishMint"
              className="footer-brand"
            >
              wishmint
            </Link>

            <nav aria-label="Footer links" className="footer-links">
              <Link href="/privacy" className="footer-link">
                Privacy Policy
              </Link>
              <Link href="/terms" className="footer-link">
                Terms of Service
              </Link>
              <Link href="/refund" className="footer-link">
                Refund Policy
              </Link>
              <Link href="/contact" className="footer-link">
                Contact
              </Link>
              <a
                href={`mailto:${en.landing.footer.contact}`}
                className="footer-link"
              >
                {en.landing.footer.contact}
              </a>
            </nav>
          </div>

          {/* Privacy line */}
          <p className="footer-privacy-note">
            {en.landing.footer.privacyNote}
          </p>

          {/* Copyright line */}
          <p className="footer-copyright">
            {year !== null ? (
              <>
                &copy; {year} {en.landing.footer.brandName}
              </>
            ) : (
              <>&copy; {en.landing.footer.brandName}</>
            )}
          </p>
        </div>
      </footer>
    </>
  );
}
