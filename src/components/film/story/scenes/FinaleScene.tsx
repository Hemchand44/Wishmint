"use client";

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SceneFrame } from "../SceneFrame";
import { StoryContext } from "../StoryContext";
import type { SceneProps } from "../types";
import { OCCASIONS, asOccasion } from "@/lib/config/occasions";

// ── Keepsake helper (unchanged from LegacyFinaleScene) ──────────────────────
async function saveKeepsake(root: HTMLElement, name: string, line: string) {
  try {
    const docStyle = getComputedStyle(document.documentElement);
    const family = [
      docStyle.getPropertyValue("--font-display").trim(),
      docStyle.getPropertyValue("--font-display-deva").trim(),
      "serif",
    ]
      .filter(Boolean)
      .join(", ");
    try {
      await document.fonts.load(`300 100px ${family}`);
    } catch {
      /* fall back */
    }

    const rootStyle = getComputedStyle(root);
    const bg = rootStyle.getPropertyValue("--color-bg").trim() || "black";
    const text =
      rootStyle.getPropertyValue("--color-text-dark").trim() || "white";
    const accent =
      rootStyle.getPropertyValue("--theme-accent").trim() || text;

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.globalAlpha = 0.6;
    ctx.fillStyle = text;
    ctx.font = `italic 300 56px ${family}`;
    ctx.fillText(line, 540, 860);

    ctx.globalAlpha = 1;
    let size = 160;
    ctx.font = `300 ${size}px ${family}`;
    while (ctx.measureText(name).width > 880 && size > 48) {
      size -= 8;
      ctx.font = `300 ${size}px ${family}`;
    }
    ctx.fillText(name, 540, 1000);

    ctx.fillStyle = accent;
    ctx.fillRect(480, 1100, 120, 3);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wishmint-keepsake.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    /* saving is a nice-to-have */
  }
}

// ── CSS-only petal + sparkle animation ───────────────────────────────────────
const FINALE_CSS = `
@keyframes finalePetalFall {
  0%   { transform: translateY(-24px) translateX(0px) rotate(0deg) scale(0.9);   opacity: 0; }
  10%  { opacity: 0.95; }
  50%  { transform: translateY(50vh) translateX(14px) rotate(260deg) scale(1);  opacity: 0.9; }
  85%  { opacity: 0.75; }
  100% { transform: translateY(105vh) translateX(-10px) rotate(540deg) scale(0.7); opacity: 0; }
}
@keyframes finaleSparkleFall {
  0%   { transform: translateY(-20px) scale(0.5) rotate(0deg);   opacity: 0; }
  12%  { opacity: 1; transform: translateY(12vh) scale(1.1) rotate(45deg); }
  55%  { opacity: 0.9; transform: translateY(55vh) scale(0.85) rotate(135deg); }
  85%  { opacity: 0.6; }
  100% { transform: translateY(105vh) scale(0.3) rotate(225deg); opacity: 0; }
}
@keyframes finaleGlow {
  0%, 100% { opacity: 0.14; }
  50%       { opacity: 0.22; }
}
@keyframes finaleNameIn {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: none; }
}
@keyframes finaleSubIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes finaleActionsIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  @keyframes finalePetalFall   { 0%, 100% {} }
  @keyframes finaleSparkleFall { 0%, 100% {} }
  @keyframes finaleNameIn      { from { opacity: 0; } to { opacity: 1; } }
  @keyframes finaleSubIn       { from { opacity: 0; } to { opacity: 1; } }
  @keyframes finaleActionsIn   { from { opacity: 0; } to { opacity: 1; } }
}
`;

// ── Petal particle data (deterministic from index) ───────────────────────────
interface PetalDef {
  left: number;      // %
  delay: number;     // ms
  duration: number;  // ms
  size: number;      // px
  rotate: number;    // deg initial
  color: string;
  type: "petal" | "sparkle";
}

const PETAL_COLORS = ["#E7A7B0", "#C47F88", "#F7D6DC", "#A85A64", "#E9C98B"];
const SPARKLE_COLORS = ["#E9C98B", "#F5D78A", "#ECC86C", "#D4A737"];

function buildParticles(count: number): PetalDef[] {
  const particles: PetalDef[] = [];
  for (let i = 0; i < count; i++) {
    // All derived from index — no Math.random(), SSR-safe
    const pct = (i / count) * 100;
    const phase = (i * 137.508) % 360; // golden angle spread
    const isSparkle = i % 7 === 3;
    particles.push({
      left: ((pct + (phase % 30)) % 95) + 2,
      delay: ((i * 389) % 2400) + 200, // 200–2600ms
      duration: ((i * 571) % 2000) + 3500, // 3500–5500ms
      size: isSparkle ? 7 + (i % 4) : 10 + (i % 8),
      rotate: (i * 73) % 360,
      color: isSparkle
        ? SPARKLE_COLORS[i % SPARKLE_COLORS.length]
        : PETAL_COLORS[i % PETAL_COLORS.length],
      type: isSparkle ? "sparkle" : "petal",
    });
  }
  return particles;
}

const PARTICLES = buildParticles(14 + 4); // 14 petals + 4 gold sparkles

// ── Component ─────────────────────────────────────────────────────────────────
export function FinaleScene({ gift, active, reducedMotion, mode }: SceneProps) {
  const { restart } = useContext(StoryContext);
  const wrapRef = useRef<HTMLDivElement>(null);

  const isPreview = mode === "preview";
  void isPreview; // available for future preview-mode gating
  const isDevanagari = gift.lang === "hi";

  const occasion = OCCASIONS[asOccasion(gift.occasion)];
  const greeting = isDevanagari
    ? occasion.finaleGreetingHi
    : occasion.finaleGreeting;

  // Translation keys from en.json storyScenes
  // We use inline strings with keys: finaleSubline, finaleSave, finaleWatchAgain, finaleCreateOne, finaleCelebrateAgain
  const t = {
    subline: "Someone made this just for you.",
    save: "Save this memory",
    watchAgain: "Watch again",
    createOne: "Create one for someone",
    celebrateAgain: occasion.replayLabel,
  };

  // Animation sequencing
  const [nameVisible, setNameVisible] = useState(false);
  const [subVisible, setSubVisible] = useState(false);
  const [actionsVisible, setActionsVisible] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [particlesDone, setParticlesDone] = useState(false);
  const [celebrateCount, setCelebrateCount] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const particleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerParticles = useCallback(() => {
    if (reducedMotion) return;
    if (particleTimerRef.current) clearTimeout(particleTimerRef.current);
    setShowParticles(true);
    setParticlesDone(false);
    // Remove from DOM after 6s (longest duration 5.5s + delay 2.6s = ~8s, but
    // we clear them after 6s to cover the common case gracefully)
    particleTimerRef.current = setTimeout(() => {
      setShowParticles(false);
      setParticlesDone(true);
    }, 8200);
  }, [reducedMotion]);

  useEffect(() => {
    if (!active) {
      if (particleTimerRef.current) {
        clearTimeout(particleTimerRef.current);
        particleTimerRef.current = null;
      }
      return;
    }
    const t1 = setTimeout(() => setNameVisible(true), reducedMotion ? 0 : 150);
    const t2 = setTimeout(() => setSubVisible(true), reducedMotion ? 0 : 450);
    const t3 = setTimeout(() => {
      setActionsVisible(true);
      triggerParticles();
    }, reducedMotion ? 0 : 600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [active, reducedMotion, triggerParticles]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (particleTimerRef.current) clearTimeout(particleTimerRef.current);
    };
  }, []);

  const handleSave = () => {
    if (wrapRef.current) {
      void saveKeepsake(wrapRef.current, gift.recipientName, occasion.keepsakeLine);
    }
  };

  const handleCelebrateAgain = () => {
    setCelebrateCount((n) => n + 1);
    setCelebrateKey((k) => k + 1);
    triggerParticles();
  };

  const giftSlug =
    "slug" in gift && typeof gift.slug === "string" ? gift.slug : undefined;
  void giftSlug; // available for future use (keepsake filename, utm, etc.)

  return (
    <div ref={wrapRef} style={{ width: "100%", height: "100%" }}>
      <style>{FINALE_CSS}</style>

      {/* Soft rose glow — always, brighter under reduced motion */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <div
          style={{
            width: "min(85vw, 460px)",
            height: "min(85vw, 460px)",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(168,90,100,0.22) 0%, rgba(231,167,176,0.1) 50%, transparent 70%)",
            filter: "blur(48px)",
            animation: !reducedMotion && active
              ? "finaleGlow 4s ease-in-out infinite"
              : undefined,
            opacity: reducedMotion ? 0.18 : undefined,
          }}
        />
      </div>

      {/* CSS particles — below buttons, above glow */}
      {active && showParticles && !reducedMotion && (
        <div
          key={celebrateKey}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: 1,
          }}
        >
          {PARTICLES.map((p, i) =>
            p.type === "petal" ? (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: -24,
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.size * 1.3,
                  borderRadius: "50% 50% 40% 60% / 60% 60% 40% 40%",
                  background: p.color,
                  opacity: 0,
                  animation: `finalePetalFall ${p.duration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94) ${p.delay}ms both`,
                }}
              />
            ) : (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: -20,
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  background: p.color,
                  boxShadow: `0 0 8px 2px ${p.color}AA`,
                  opacity: 0,
                  animation: `finaleSparkleFall ${p.duration}ms linear ${p.delay}ms both`,
                }}
              />
            )
          )}
        </div>
      )}

      {/* Main content — above particles */}
      <SceneFrame>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "clamp(14px, 4vw, 24px)",
            padding: "0 var(--space-5, 20px)",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {/* Headline: greeting then name on next line */}
          <h1
            lang={gift.lang}
            style={{
              margin: 0,
              lineHeight: 1.15,
              fontFamily: isDevanagari
                ? "var(--font-heading, var(--font-display-deva)), var(--font-display), serif"
                : "var(--font-heading, var(--font-display)), serif",
            }}
          >
            <span
              style={{
                display: "block",
                fontWeight: 400,
                fontSize: "clamp(1.5rem, 7vw, 2rem)",
                color: "var(--color-ink, var(--color-text-dark, #2B1B1E))",
                opacity: nameVisible ? 1 : 0,
                animation: nameVisible
                  ? "finaleNameIn 700ms var(--ease-cinematic, cubic-bezier(0.25,0.46,0.45,0.94)) both"
                  : undefined,
              }}
            >
              {greeting}
            </span>
            <span
              style={{
                display: "block",
                fontWeight: 500,
                fontSize: "clamp(2.25rem, 10vw, 3.25rem)",
                fontStyle: "italic",
                color: "var(--color-accent, #A85A64)",
                opacity: nameVisible ? 1 : 0,
                animation: nameVisible
                  ? "finaleNameIn 700ms var(--ease-cinematic, cubic-bezier(0.25,0.46,0.45,0.94)) 100ms both"
                  : undefined,
              }}
            >
              {gift.recipientName}
            </span>
          </h1>

          {/* Quiet subline */}
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-ui, sans-serif)",
              fontSize: "var(--type-ui-md, 0.9375rem)",
              color: "var(--color-muted, #8F6672)",
              opacity: subVisible ? 1 : 0,
              animation: subVisible
                ? "finaleSubIn 500ms var(--ease-default, ease) both"
                : undefined,
            }}
          >
            {t.subline}
          </p>

          {/* Action buttons */}
          {actionsVisible && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
                width: "100%",
                maxWidth: 320,
                animation:
                  "finaleActionsIn 500ms var(--ease-default, ease) both",
              }}
            >
              {/* Primary: Save this memory */}
              <button
                type="button"
                onClick={handleSave}
                style={{
                  width: "100%",
                  height: 52,
                  borderRadius: 999,
                  border: "none",
                  background: "var(--color-accent, #A85A64)",
                  color: "var(--color-bg, #FFF5F5)",
                  fontFamily: "var(--font-ui, sans-serif)",
                  fontSize: "var(--type-ui-md, 0.9375rem)",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "opacity 150ms ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  boxSizing: "border-box",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.88"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
              >
                {/* Download icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 15V3" />
                  <path d="M7 10l5 5 5-5" />
                  <path d="M3 18h18" />
                </svg>
                {t.save}
              </button>

              {/* Secondary: Watch again */}
              <button
                type="button"
                onClick={restart}
                style={{
                  width: "100%",
                  height: 52,
                  borderRadius: 999,
                  border: "1.5px solid var(--color-accent, #A85A64)",
                  background: "transparent",
                  color: "var(--color-accent, #A85A64)",
                  fontFamily: "var(--font-ui, sans-serif)",
                  fontSize: "var(--type-ui-md, 0.9375rem)",
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "opacity 150ms ease",
                  boxSizing: "border-box",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.75"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
              >
                {t.watchAgain}
              </button>

              {/* Tertiary text link: Create one for someone */}
              <Link
                href="/"
                style={{
                  fontFamily: "var(--font-ui, sans-serif)",
                  fontSize: "var(--type-ui-sm, 0.8125rem)",
                  color: "var(--color-muted, #8F6672)",
                  textDecoration: "underline",
                  textUnderlineOffset: "3px",
                  cursor: "pointer",
                  marginTop: 2,
                  display: "inline-block",
                }}
              >
                {t.createOne}
              </Link>
            </div>
          )}

          {/* Celebrate again — text button, hidden once used or in reduced motion */}
          {actionsVisible && !particlesDone && !reducedMotion && celebrateCount < 3 && (
            <button
              type="button"
              onClick={handleCelebrateAgain}
              style={{
                fontFamily: "var(--font-ui, sans-serif)",
                fontSize: "var(--type-ui-sm, 0.8125rem)",
                color: "var(--color-muted, #8F6672)",
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
                padding: 0,
                marginTop: -4,
              }}
              aria-label="Replay petals"
            >
              {t.celebrateAgain}
            </button>
          )}
        </div>
      </SceneFrame>
    </div>
  );
}
