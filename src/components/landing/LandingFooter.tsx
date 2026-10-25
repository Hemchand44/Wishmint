"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import en from "@/lib/messages/en.json";

const emptySubscribe = () => () => {};

/**
 * LandingFooter — minimal. Brand name, privacy note, contact, copyright.
 * Warm, quiet, no decoration.
 * Year is read client-side via useSyncExternalStore to avoid prerender blocking and hydration mismatch.
 */
export function LandingFooter() {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => null
  );

  return (
    <footer
      aria-label="Site footer"
      style={{
        background: "var(--color-bg)",
        borderTop: "1px solid var(--color-border)",
        paddingTop: "var(--space-12)",
        paddingBottom: "var(--space-12)",
      }}
    >
      <div
        className="px-6 mx-auto"
        style={{
          maxWidth: "1200px",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-6)",
        }}
      >
        {/* Top row: brand + contact */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "var(--space-6)",
          }}
        >
          {/* Brand */}
          <Link
            href="/"
            aria-label="WishMint — home"
            style={{
              fontFamily: "var(--font-display), serif",
              fontSize: "var(--type-ui-md)",
              fontWeight: 500,
              color: "var(--color-text-dark)",
              letterSpacing: "0.04em",
              textDecoration: "none",
              opacity: 0.8,
            }}
          >
            {en.landing.footer.brandName}
          </Link>

          {/* Contact */}
          <a
            href={`mailto:${en.landing.footer.contact}`}
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
              opacity: 0.4,
              textDecoration: "none",
              letterSpacing: "0.02em",
              minHeight: "44px",
              display: "inline-flex",
              alignItems: "center",
              transition: "opacity 200ms var(--ease-default)",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.7")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.4")
            }
          >
            {en.landing.footer.contact}
          </a>
        </div>

        {/* Legal & Trust navigation links */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "var(--space-6)",
          }}
        >
          <Link
            href="/privacy"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
              opacity: 0.45,
              textDecoration: "none",
              letterSpacing: "0.02em",
              transition: "opacity 200ms var(--ease-default)",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.8")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.45")
            }
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
              opacity: 0.45,
              textDecoration: "none",
              letterSpacing: "0.02em",
              transition: "opacity 200ms var(--ease-default)",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.8")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.45")
            }
          >
            Terms of Service
          </Link>
          <Link
            href="/refund"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
              opacity: 0.45,
              textDecoration: "none",
              letterSpacing: "0.02em",
              transition: "opacity 200ms var(--ease-default)",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.8")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.45")
            }
          >
            Refund Policy
          </Link>
          <Link
            href="/contact"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
              opacity: 0.45,
              textDecoration: "none",
              letterSpacing: "0.02em",
              transition: "opacity 200ms var(--ease-default)",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.8")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.opacity = "0.45")
            }
          >
            Contact
          </Link>
        </div>

        {/* Privacy note */}
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            color: "var(--color-text-dark)",
            opacity: 0.3,
            margin: 0,
            letterSpacing: "0.02em",
          }}
        >
          {en.landing.footer.privacyNote}
        </p>

        {/* Copyright — year populated client-side to avoid prerender blocking */}
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-text-dark)",
            opacity: 0.2,
            margin: 0,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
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
  );
}
