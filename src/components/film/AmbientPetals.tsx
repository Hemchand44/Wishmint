"use client";

// AmbientPetals — soft falling petals + tiny sparkles across the whole film.
// Hand-crafted CSS only: transform/opacity keyframes, fixed small particle
// count, pauses when the tab is hidden, renders nothing for reduced motion.
// Deliberately subtle and irregular (varied size, drift, timing) so it feels
// like real petals in a breeze, not a generated effect.

import { useEffect, useState } from "react";

const CSS = `
@keyframes wmPetalDrift {
  0%   { transform: translate3d(0,-6vh,0) rotate(0deg); opacity: 0; }
  8%   { opacity: var(--wm-o, .5); }
  30%  { transform: translate3d(var(--wm-sway, 18px),30vh,0) rotate(140deg); }
  55%  { transform: translate3d(calc(var(--wm-sway, 18px) * -0.7),55vh,0) rotate(230deg); opacity: var(--wm-o, .5); }
  80%  { transform: translate3d(var(--wm-sway, 18px),82vh,0) rotate(320deg); }
  100% { transform: translate3d(calc(var(--wm-sway, 18px) * -0.4),108vh,0) rotate(410deg); opacity: 0; }
}
@keyframes wmSparkleDrift {
  0%   { transform: translate3d(0,-4vh,0) scale(.6) rotate(0deg); opacity: 0; }
  15%  { opacity: var(--wm-o, .7); }
  45%  { transform: translate3d(var(--wm-sway, 10px),45vh,0) scale(1) rotate(90deg); opacity: calc(var(--wm-o, .7) * .55); }
  70%  { opacity: var(--wm-o, .7); }
  100% { transform: translate3d(calc(var(--wm-sway, 10px) * -1),106vh,0) scale(.5) rotate(180deg); opacity: 0; }
}
.wm-ambient-paused * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  .wm-ambient { display: none !important; }
}
`;

interface Particle {
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  opacity: number;
  color: string;
  kind: "petal" | "sparkle";
}

const PETAL_COLORS = ["#E9B7C0", "#DFA3AE", "#F4D3D9", "#E5C39A"];
const SPARKLE_COLORS = ["#E9C98B", "#F0D9A0", "#E3BC72"];

// Deterministic, irregular spread (golden-angle-ish) — no Math.random, SSR-safe.
function buildParticles(): Particle[] {
  const out: Particle[] = [];
  const petals = 11;
  const sparkles = 6;
  for (let i = 0; i < petals; i++) {
    out.push({
      left: ((i * 37.7 + 6) % 94) + 2,
      size: 7 + ((i * 5) % 7), // 7–13px
      delay: -((i * 1730) % 14000),
      duration: 12000 + ((i * 977) % 7000), // 12–19s, slow
      sway: 12 + ((i * 13) % 26),
      opacity: 0.32 + ((i * 7) % 30) / 100, // .32–.61
      color: PETAL_COLORS[i % PETAL_COLORS.length],
      kind: "petal",
    });
  }
  for (let i = 0; i < sparkles; i++) {
    out.push({
      left: ((i * 53.3 + 11) % 92) + 3,
      size: 5 + ((i * 3) % 5), // 5–9px
      delay: -((i * 2710 + 900) % 15000),
      duration: 13000 + ((i * 1130) % 6000),
      sway: 8 + ((i * 11) % 18),
      opacity: 0.45 + ((i * 9) % 35) / 100,
      color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
      kind: "sparkle",
    });
  }
  return out;
}

const PARTICLES = buildParticles();

export function AmbientPetals({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState !== "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (reducedMotion) return null;
  const paused = hidden || !active;

  return (
    <div
      aria-hidden="true"
      className={`wm-ambient${paused ? " wm-ambient-paused" : ""}`}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 3,
      }}
    >
      <style>{CSS}</style>
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          style={
            {
              position: "absolute",
              top: 0,
              left: `${p.left}%`,
              width: p.size,
              height: p.kind === "petal" ? p.size * 1.35 : p.size,
              background: p.color,
              opacity: 0,
              borderRadius:
                p.kind === "petal"
                  ? "80% 6% 80% 6% / 90% 10% 90% 10%"
                  : undefined,
              clipPath:
                p.kind === "sparkle"
                  ? "polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)"
                  : undefined,
              willChange: "transform, opacity",
              animation: `${p.kind === "petal" ? "wmPetalDrift" : "wmSparkleDrift"} ${p.duration}ms linear ${p.delay}ms infinite`,
              "--wm-sway": `${p.sway}px`,
              "--wm-o": p.opacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
