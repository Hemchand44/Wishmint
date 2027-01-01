"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

const TAPS_TO_FILL = 12;

/* Lightweight CSS petals — capped count, transform/opacity only,
   so mid-range phones stay smooth (no canvas, no fireworks). */
const PETALS = [
  { left: "6%", delay: "0s", duration: "11s", size: 14 },
  { left: "16%", delay: "2.4s", duration: "13s", size: 11 },
  { left: "27%", delay: "5s", duration: "12s", size: 16 },
  { left: "39%", delay: "1.2s", duration: "14s", size: 10 },
  { left: "52%", delay: "3.6s", duration: "11.5s", size: 13 },
  { left: "63%", delay: "6.2s", duration: "13.5s", size: 11 },
  { left: "74%", delay: "0.8s", duration: "12.5s", size: 15 },
  { left: "85%", delay: "4.4s", duration: "14.5s", size: 10 },
  { left: "93%", delay: "7s", duration: "12s", size: 12 },
];

export default function ValentineWishClient() {
  const params = useSearchParams();
  const from = (params.get("from") || "Someone who loves you").slice(0, 40);
  const to = (params.get("to") || "you").slice(0, 40);
  const message = (params.get("msg") || "").slice(0, 280);

  const [taps, setTaps] = useState(0);
  const [opened, setOpened] = useState(false);
  const fill = Math.min(100, Math.round((taps / TAPS_TO_FILL) * 100));
  const full = taps >= TAPS_TO_FILL;

  const giftBackShare = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://wishmint.in";
    return `https://wa.me/?text=${encodeURIComponent(
      `I made a little Valentine surprise for you ❤️ Make one back for me: ${origin}/valentine`
    )}`;
  }, []);

  return (
    <main
      style={{
        minHeight: "100dvh",
        position: "relative",
        overflow: "hidden",
        background:
          "linear-gradient(180deg, #fff5f8 0%, #ffe3ee 55%, #ffd3e4 100%)",
        color: "#43182b",
        padding: "72px 20px 64px",
        textAlign: "center",
      }}
    >
      <style>{`
        @keyframes valentine-petal-fall {
          0% { transform: translate3d(0,-6vh,0) rotate(0deg); opacity: 0; }
          10% { opacity: .85; }
          100% { transform: translate3d(-4vw,108vh,0) rotate(300deg); opacity: 0; }
        }
        @keyframes valentine-heart-beat {
          0%,100% { transform: scale(1); }
          30% { transform: scale(1.06); }
          55% { transform: scale(0.99); }
        }
        .valentine-petal {
          position: absolute; top: 0; border-radius: 80% 0 80% 0;
          background: rgba(231,84,128,.45); pointer-events: none;
          animation: valentine-petal-fall linear infinite;
          will-change: transform, opacity;
        }
        @media (prefers-reduced-motion: reduce) {
          .valentine-petal { animation: none; opacity: 0; }
        }
      `}</style>

      {PETALS.map((petal, index) => (
        <span
          key={index}
          className="valentine-petal"
          aria-hidden="true"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
        />
      ))}

      <div style={{ maxWidth: 560, margin: "0 auto", position: "relative" }}>
        <p
          style={{
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            fontSize: 13,
            fontWeight: 700,
            color: "#b83a6e",
            margin: "0 0 12px",
          }}
        >
          A Valentine surprise
        </p>
        <h1
          style={{
            fontFamily: "var(--ny-script), cursive",
            fontSize: "clamp(2.4rem, 8vw, 3.8rem)",
            lineHeight: 1.15,
            margin: "0 0 10px",
            fontWeight: 700,
          }}
        >
          {to}, this heart is empty without you
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: "#6d2444", margin: "0 0 30px" }}>
          {from} sealed a letter inside it. Tap the heart to fill it with
          petals — when it is full, the letter opens.
        </p>

        <button
          type="button"
          aria-label={full ? "Heart is full" : "Tap to fill the heart"}
          onClick={() => setTaps((value) => Math.min(TAPS_TO_FILL, value + 1))}
          style={{
            position: "relative",
            width: 190,
            height: 190,
            borderRadius: "50%",
            border: "none",
            cursor: full ? "default" : "pointer",
            background: "rgba(255,255,255,0.75)",
            boxShadow: "0 20px 50px rgba(184,58,110,0.28)",
            animation: "valentine-heart-beat 1.6s ease-in-out infinite",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              fontSize: 96,
              lineHeight: 1,
              color: "#f6c3d6",
            }}
          >
            ♥
          </span>
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              fontSize: 96,
              lineHeight: 1,
              color: "#e75480",
              clipPath: `inset(${100 - fill}% 0 0 0)`,
              transition: "clip-path 220ms ease-out",
            }}
          >
            ♥
          </span>
        </button>

        <p style={{ margin: "20px 0 0", fontWeight: 600, color: "#b83a6e" }}>
          {full ? "The heart is full ❤️" : `Tap to fill it… ${fill}%`}
        </p>

        {full && !opened ? (
          <button
            type="button"
            onClick={() => setOpened(true)}
            style={{
              marginTop: 26,
              padding: "15px 30px",
              borderRadius: 999,
              border: "none",
              background: "linear-gradient(135deg, #e75480, #b83a6e)",
              color: "#fff",
              fontSize: 17,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 12px 28px rgba(184, 58, 110, 0.35)",
            }}
          >
            Open the sealed letter
          </button>
        ) : null}

        {opened ? (
          <section
            style={{
              marginTop: 30,
              background: "rgba(255,255,255,0.97)",
              borderRadius: 24,
              padding: "30px 26px",
              boxShadow: "0 24px 60px rgba(120, 20, 60, 0.22)",
              textAlign: "left",
            }}
          >
            <p
              style={{
                fontFamily: "var(--ny-hand), cursive",
                fontSize: 28,
                lineHeight: 1.45,
                margin: "0 0 14px",
                color: "#43182b",
              }}
            >
              {message ||
                `Dear ${to}, some feelings are too big for a forwarded image. So here is a small heart, filled by your own taps — every petal in it is a reason I am glad you are mine. Happy Valentine's Day.`}
            </p>
            <p
              style={{
                fontFamily: "var(--ny-hand), cursive",
                fontSize: 26,
                margin: 0,
                color: "#b83a6e",
              }}
            >
              — {from}
            </p>

            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 26,
              }}
            >
              <Link
                href="/valentine"
                style={{
                  flex: "1 1 180px",
                  padding: "14px 18px",
                  borderRadius: 999,
                  background: "linear-gradient(135deg, #e75480, #b83a6e)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 15,
                  textAlign: "center",
                  textDecoration: "none",
                }}
              >
                Send one back — free
              </Link>
              <a
                href={giftBackShare}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  flex: "1 1 160px",
                  padding: "14px 18px",
                  borderRadius: 999,
                  background: "#128c7e",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 15,
                  textAlign: "center",
                  textDecoration: "none",
                }}
              >
                Share on WhatsApp
              </a>
            </div>

            <p
              style={{
                margin: "24px 0 0",
                fontSize: 15,
                lineHeight: 1.65,
                color: "#6d2444",
              }}
            >
              Want to say it with your own photos and voice? Make a personal
              WishMint film — up to 25 photos, a two-minute voice note and a
              letter, sealed in a private link for ₹49.{" "}
              <Link href="/studio" style={{ color: "#b83a6e", fontWeight: 700 }}>
                Make the full film
              </Link>
            </p>
          </section>
        ) : null}
      </div>
    </main>
  );
}
