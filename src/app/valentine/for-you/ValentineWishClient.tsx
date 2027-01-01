"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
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

/* Reasons revealed one by one as the recipient pops each heart. */
const REASONS = [
  "Your laugh is still my favourite sound.",
  "Even ordinary days feel lighter with you in them.",
  "You remember the small things. So do I — because of you.",
  "Distance, busy days, bad moods — you are still my first thought.",
  "If I had to choose again, in every life, I would find you.",
];

const PROMISES = [
  { label: "A long walk, phones away", detail: "Just us, and nowhere to rush to." },
  { label: "Your favourite meal, my treat", detail: "Order anything. I will not even look at the bill." },
  { label: "One whole evening, only yours", detail: "Your playlist, your film, your rules." },
];

const REPLY_EMOJIS = ["❤️", "🥹", "😍", "🫶", "💌"];

type Stage = "envelope" | "heart" | "reasons" | "scratch" | "promise" | "letter";

const STAGE_ORDER: Stage[] = ["envelope", "heart", "reasons", "scratch", "promise", "letter"];

export default function ValentineWishClient() {
  const params = useSearchParams();
  const from = (params.get("from") || "Someone who loves you").slice(0, 40);
  const to = (params.get("to") || "you").slice(0, 40);
  const message = (params.get("msg") || "").slice(0, 280);
  const secret = (params.get("secret") || "").slice(0, 140);

  const [stage, setStage] = useState<Stage>("envelope");
  const [taps, setTaps] = useState(0);
  const [popped, setPopped] = useState<boolean[]>(REASONS.map(() => false));
  const [scratch, setScratch] = useState(0); // 0..100 revealed
  const [promise, setPromise] = useState<number | null>(null);
  const [replyEmoji, setReplyEmoji] = useState("");
  const [replyText, setReplyText] = useState("");
  const scratchRef = useRef<HTMLDivElement | null>(null);
  const scratching = useRef(false);

  const fill = Math.min(100, Math.round((taps / TAPS_TO_FILL) * 100));
  const heartFull = taps >= TAPS_TO_FILL;
  const poppedCount = popped.filter(Boolean).length;
  const stageIndex = STAGE_ORDER.indexOf(stage);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://wishmint.in";

  const giftBackShare = useMemo(
    () =>
      `https://wa.me/?text=${encodeURIComponent(
        `I made a little Valentine surprise for you ❤️ Make one back for me: ${origin}/valentine`
      )}`,
    [origin]
  );

  const replyShare = useMemo(() => {
    const text = `${replyEmoji ? replyEmoji + " " : ""}${
      replyText.trim() || "Your Valentine surprise made my day."
    } — ${to}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [replyEmoji, replyText, to]);

  function handleScratch(event: React.PointerEvent) {
    if (!scratching.current && event.type !== "pointerdown") return;
    const box = scratchRef.current?.getBoundingClientRect();
    if (!box) return;
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) return;
    setScratch((value) => Math.min(100, value + 4));
  }

  const card: React.CSSProperties = {
    marginTop: 28,
    background: "rgba(255,255,255,0.97)",
    borderRadius: 24,
    padding: "30px 26px",
    boxShadow: "0 24px 60px rgba(120, 20, 60, 0.22)",
  };
  const primaryBtn: React.CSSProperties = {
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
  };
  const heading: React.CSSProperties = {
    fontFamily: "var(--ny-script), cursive",
    fontSize: "clamp(2.2rem, 7.5vw, 3.4rem)",
    lineHeight: 1.15,
    margin: "0 0 10px",
    fontWeight: 700,
  };
  const sub: React.CSSProperties = {
    fontSize: 17,
    lineHeight: 1.6,
    color: "#6d2444",
    margin: "0 0 8px",
  };

  return (
    <main
      style={{
        minHeight: "100dvh",
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(180deg, #fff5f8 0%, #ffe3ee 55%, #ffd3e4 100%)",
        color: "#43182b",
        padding: "56px 20px 64px",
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
        @keyframes valentine-pop-in {
          0% { transform: scale(.6); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .valentine-petal {
          position: absolute; top: 0; border-radius: 80% 0 80% 0;
          background: rgba(231,84,128,.45); pointer-events: none;
          animation: valentine-petal-fall linear infinite;
          will-change: transform, opacity;
        }
        .valentine-pop { animation: valentine-pop-in .35s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .valentine-petal { animation: none; opacity: 0; }
          .valentine-pop { animation: none; }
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
            margin: "0 0 14px",
          }}
        >
          A Valentine surprise
        </p>

        {/* Progress dots — five small moments, not one tap-and-done */}
        <div
          aria-hidden="true"
          style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 26 }}
        >
          {STAGE_ORDER.map((name, index) => (
            <span
              key={name}
              style={{
                width: index === stageIndex ? 22 : 9,
                height: 9,
                borderRadius: 999,
                background: index <= stageIndex ? "#e75480" : "#f3c6d8",
                transition: "width .3s ease, background .3s ease",
              }}
            />
          ))}
        </div>

        {stage === "envelope" ? (
          <section className="valentine-pop">
            <h1 style={heading}>{to}, something is waiting for you</h1>
            <p style={sub}>
              {from} sealed a little journey inside this envelope — a heart to
              fill, reasons to pop, a secret to scratch, and a letter at the end.
            </p>
            <div
              aria-hidden="true"
              style={{
                margin: "30px auto 6px",
                width: 230,
                height: 150,
                borderRadius: 18,
                background: "linear-gradient(160deg, #ffffff, #ffe9f2)",
                boxShadow: "0 24px 50px rgba(184,58,110,0.28)",
                display: "grid",
                placeItems: "center",
                position: "relative",
              }}
            >
              <span style={{ fontSize: 58, color: "#e75480", lineHeight: 1 }}>💌</span>
              <span
                style={{
                  position: "absolute",
                  bottom: 14,
                  fontFamily: "var(--ny-hand), cursive",
                  fontSize: 22,
                  color: "#b83a6e",
                }}
              >
                for {to}, from {from}
              </span>
            </div>
            <button type="button" style={primaryBtn} onClick={() => setStage("heart")}>
              Open the envelope
            </button>
          </section>
        ) : null}

        {stage === "heart" ? (
          <section className="valentine-pop">
            <h1 style={heading}>This heart is empty without you</h1>
            <p style={sub}>Tap it to fill it with petals, {to}.</p>
            <button
              type="button"
              aria-label={heartFull ? "Heart is full" : "Tap to fill the heart"}
              onClick={() => setTaps((value) => Math.min(TAPS_TO_FILL, value + 1))}
              style={{
                position: "relative",
                width: 190,
                height: 190,
                marginTop: 22,
                borderRadius: "50%",
                border: "none",
                cursor: heartFull ? "default" : "pointer",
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
              {heartFull ? "The heart is full ❤️" : `Tap to fill it… ${fill}%`}
            </p>
            {heartFull ? (
              <button type="button" style={primaryBtn} onClick={() => setStage("reasons")}>
                See what is inside
              </button>
            ) : null}
          </section>
        ) : null}

        {stage === "reasons" ? (
          <section className="valentine-pop">
            <h1 style={heading}>Five little reasons</h1>
            <p style={sub}>Pop each heart, {to}. Every one hides a reason.</p>
            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "center",
                flexWrap: "wrap",
                marginTop: 24,
              }}
            >
              {REASONS.map((reason, index) => (
                <button
                  key={reason}
                  type="button"
                  aria-label={popped[index] ? `Reason ${index + 1} revealed` : `Pop heart ${index + 1}`}
                  onClick={() =>
                    setPopped((value) => value.map((item, i) => (i === index ? true : item)))
                  }
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: "50%",
                    border: "none",
                    cursor: popped[index] ? "default" : "pointer",
                    background: popped[index]
                      ? "rgba(255,255,255,0.9)"
                      : "linear-gradient(135deg, #e75480, #b83a6e)",
                    boxShadow: "0 12px 26px rgba(184,58,110,0.32)",
                    fontSize: 30,
                    color: popped[index] ? "#e75480" : "#fff",
                    WebkitTapHighlightColor: "transparent",
                  }}
                >
                  {popped[index] ? "♥" : "💗"}
                </button>
              ))}
            </div>
            <div style={{ ...card, textAlign: "left", minHeight: 150 }}>
              {poppedCount === 0 ? (
                <p style={{ margin: 0, color: "#8a5a70", fontSize: 16 }}>
                  The first heart is waiting…
                </p>
              ) : (
                REASONS.map((reason, index) =>
                  popped[index] ? (
                    <p
                      key={reason}
                      className="valentine-pop"
                      style={{
                        margin: "0 0 12px",
                        fontFamily: "var(--ny-hand), cursive",
                        fontSize: 24,
                        lineHeight: 1.4,
                        color: "#43182b",
                      }}
                    >
                      {index + 1}. {reason}
                    </p>
                  ) : null
                )
              )}
            </div>
            {poppedCount === REASONS.length ? (
              <button type="button" style={primaryBtn} onClick={() => setStage("scratch")}>
                One secret is still hidden
              </button>
            ) : (
              <p style={{ margin: "18px 0 0", fontWeight: 600, color: "#b83a6e" }}>
                {poppedCount} of {REASONS.length} reasons found
              </p>
            )}
          </section>
        ) : null}

        {stage === "scratch" ? (
          <section className="valentine-pop">
            <h1 style={heading}>Scratch the secret</h1>
            <p style={sub}>
              {from} hid one line under here. Rub it with your finger to reveal it.
            </p>
            <div
              ref={scratchRef}
              role="button"
              aria-label="Scratch to reveal the secret message"
              tabIndex={0}
              onPointerDown={(event) => {
                scratching.current = true;
                handleScratch(event);
              }}
              onPointerMove={handleScratch}
              onPointerUp={() => {
                scratching.current = false;
              }}
              onPointerLeave={() => {
                scratching.current = false;
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") setScratch(100);
              }}
              style={{
                ...card,
                position: "relative",
                overflow: "hidden",
                minHeight: 170,
                display: "grid",
                placeItems: "center",
                touchAction: "none",
                cursor: "pointer",
                userSelect: "none",
                WebkitUserSelect: "none",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--ny-hand), cursive",
                  fontSize: 28,
                  lineHeight: 1.45,
                  color: "#43182b",
                  padding: "0 8px",
                }}
              >
                {secret ||
                  `${to}, of all the people in the world, my heart keeps choosing you. Every single day.`}
              </p>
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  background:
                    "repeating-linear-gradient(45deg, #f6a8c4 0 14px, #ef8fb4 14px 28px)",
                  color: "#fff",
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  fontSize: 15,
                  opacity: Math.max(0, 1 - scratch / 70),
                  pointerEvents: "none",
                  transition: "opacity .15s linear",
                }}
              >
                SCRATCH HERE ✦
              </div>
            </div>
            {scratch >= 70 ? (
              <button type="button" style={primaryBtn} onClick={() => setStage("promise")}>
                Now choose your promise
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setScratch(100)}
                style={{
                  marginTop: 18,
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: "1.5px solid #b83a6e",
                  background: "transparent",
                  color: "#b83a6e",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Reveal it for me
              </button>
            )}
          </section>
        ) : null}

        {stage === "promise" ? (
          <section className="valentine-pop">
            <h1 style={heading}>One promise, your pick</h1>
            <p style={sub}>
              {from} owes you one of these, {to}. Choose the one you want.
            </p>
            <div style={{ display: "grid", gap: 12, marginTop: 24 }}>
              {PROMISES.map((item, index) => (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={promise === index}
                  onClick={() => setPromise(index)}
                  style={{
                    textAlign: "left",
                    padding: "18px 20px",
                    borderRadius: 18,
                    border:
                      promise === index ? "2px solid #e75480" : "1.5px solid #f3c6d8",
                    background: promise === index ? "#fff0f6" : "rgba(255,255,255,0.95)",
                    cursor: "pointer",
                    boxShadow: "0 10px 24px rgba(184,58,110,0.16)",
                  }}
                >
                  <span style={{ display: "block", fontWeight: 800, fontSize: 17, color: "#43182b" }}>
                    {promise === index ? "💖 " : "🤍 "}
                    {item.label}
                  </span>
                  <span style={{ display: "block", marginTop: 4, fontSize: 15, color: "#6d2444" }}>
                    {item.detail}
                  </span>
                </button>
              ))}
            </div>
            {promise !== null ? (
              <button type="button" style={primaryBtn} onClick={() => setStage("letter")}>
                Seal it with the letter
              </button>
            ) : null}
          </section>
        ) : null}

        {stage === "letter" ? (
          <section className="valentine-pop">
            <h1 style={heading}>And finally, the letter</h1>
            <div style={{ ...card, textAlign: "left" }}>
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
                  `Dear ${to}, some feelings are too big for a forwarded image. So here is a heart you filled yourself, five reasons, one secret, and a promise — every petal in it is a reason I am glad you are mine. Happy Valentine's Day.`}
              </p>
              {promise !== null ? (
                <p style={{ margin: "0 0 14px", fontSize: 16, color: "#6d2444" }}>
                  Your chosen promise: <strong>{PROMISES[promise].label}</strong> —{" "}
                  {from} has no escape now. 😄
                </p>
              ) : null}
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
            </div>

            {/* Reply — a reaction back to the sender, no account needed */}
            <div style={{ ...card, textAlign: "left" }}>
              <p style={{ margin: "0 0 12px", fontWeight: 800, fontSize: 17 }}>
                Reply to {from}
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {REPLY_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`Reply with ${emoji}`}
                    aria-pressed={replyEmoji === emoji}
                    onClick={() => setReplyEmoji(emoji)}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: "50%",
                      border:
                        replyEmoji === emoji ? "2px solid #e75480" : "1.5px solid #f3c6d8",
                      background: replyEmoji === emoji ? "#fff0f6" : "#fff",
                      fontSize: 24,
                      cursor: "pointer",
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <input
                value={replyText}
                onChange={(event) => setReplyText(event.target.value.slice(0, 140))}
                placeholder="One line back… (optional)"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "13px 15px",
                  borderRadius: 14,
                  border: "1.5px solid #f3c6d8",
                  fontSize: 16,
                  background: "#fffafc",
                  color: "#43182b",
                  marginBottom: 14,
                }}
              />
              <a
                href={replyShare}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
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
                Send my reply on WhatsApp
              </a>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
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
                margin: "24px auto 0",
                maxWidth: 480,
                fontSize: 15,
                lineHeight: 1.65,
                color: "#6d2444",
              }}
            >
              Want to say it with your own photos and voice? Make a personal
              WishMint film — up to 25 photos, a two-minute voice note and a
              letter, sealed in a private link for ₹49 launch price (regular ₹99).{" "}
              <Link href="/studio?occasion=valentine" style={{ color: "#b83a6e", fontWeight: 700 }}>
                Make the full film
              </Link>
            </p>
          </section>
        ) : null}
      </div>
    </main>
  );
}
