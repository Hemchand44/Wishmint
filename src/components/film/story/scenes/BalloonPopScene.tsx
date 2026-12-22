"use client";

// BalloonPopScene — tap balloons to pop them and reveal photos inside.
// Uses up to 6 existing photos/captions. CSS transform/opacity only.

import { useMemo, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import type { SceneProps } from "../types";

const COLORS = ["#D98A96", "#E9B7C0", "#C9A86A", "#A8C3A0", "#93A8C4", "#D9A05B"];

const CSS = `
@keyframes wmBalloonFloat {
  0%,100% { transform: translateY(0) rotate(var(--wm-tilt,0deg)); }
  50% { transform: translateY(-9px) rotate(calc(var(--wm-tilt,0deg) * -1)); }
}
@keyframes wmPopIn {
  from { opacity: 0; transform: scale(.6) rotate(-4deg); }
  to { opacity: 1; transform: scale(1) rotate(var(--wm-tilt,0deg)); }
}
@media (prefers-reduced-motion: reduce) {
  .wm-balloon { animation: none !important; }
}
`;

export function BalloonPopScene({ gift, next, markDone, reducedMotion }: SceneProps) {
  const photos = useMemo(() => gift.photos.slice(0, 6), [gift.photos]);
  const [popped, setPopped] = useState<ReadonlySet<number>>(new Set());
  const allPopped = popped.size >= photos.length && photos.length > 0;

  const pop = (i: number) => {
    setPopped((prev) => {
      if (prev.has(i)) return prev;
      const nextSet = new Set(prev);
      nextSet.add(i);
      if (nextSet.size >= photos.length) markDone();
      return nextSet;
    });
  };

  return (
    <SceneFrame kicker="Tap to pop" title="Every balloon holds a memory">
      <style>{CSS}</style>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${photos.length <= 2 ? photos.length : 3}, 1fr)`,
          gap: 14,
          padding: "0 18px",
          maxWidth: 380,
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {photos.map((photo, i) =>
          popped.has(i) ? (
            <figure
              key={photo.id}
              style={
                {
                  margin: 0,
                  background: "#fff",
                  padding: "6px 6px 10px",
                  borderRadius: 6,
                  boxShadow: "0 8px 22px rgba(90,40,50,.18)",
                  animation: reducedMotion ? undefined : "wmPopIn 380ms ease both",
                  "--wm-tilt": `${photo.tiltSeed ?? 0}deg`,
                  transform: `rotate(${photo.tiltSeed ?? 0}deg)`,
                } as React.CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.caption || "Memory photo"}
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  aspectRatio: "1 / 1",
                  objectFit: "cover",
                  borderRadius: 4,
                  display: "block",
                }}
              />
              {photo.caption ? (
                <figcaption
                  style={{
                    fontSize: 11,
                    lineHeight: 1.35,
                    marginTop: 6,
                    textAlign: "center",
                    color: "var(--color-muted, #8F6672)",
                    fontFamily: "var(--font-ui, sans-serif)",
                  }}
                >
                  {photo.caption}
                </figcaption>
              ) : null}
            </figure>
          ) : (
            <button
              key={photo.id}
              type="button"
              className="wm-balloon"
              aria-label={`Pop balloon ${i + 1} to reveal a photo`}
              onClick={() => pop(i)}
              style={
                {
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  animation: reducedMotion
                    ? undefined
                    : `wmBalloonFloat ${2600 + i * 340}ms ease-in-out ${i * 180}ms infinite`,
                  "--wm-tilt": `${(i % 3) - 1}deg`,
                } as React.CSSProperties
              }
            >
              <span
                aria-hidden="true"
                style={{
                  width: 74,
                  height: 92,
                  borderRadius: "50% 50% 50% 50% / 55% 55% 45% 45%",
                  background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,.75), ${COLORS[i % COLORS.length]} 58%)`,
                  boxShadow: "inset -8px -10px 18px rgba(0,0,0,.12), 0 10px 20px rgba(90,40,50,.16)",
                  display: "block",
                }}
              />
              <span
                aria-hidden="true"
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: "5px solid transparent",
                  borderRight: "5px solid transparent",
                  borderBottom: `8px solid ${COLORS[i % COLORS.length]}`,
                  marginTop: -2,
                }}
              />
              <span
                aria-hidden="true"
                style={{
                  width: 1,
                  height: 34,
                  background: "rgba(120,80,90,.45)",
                }}
              />
            </button>
          )
        )}
      </div>
      <p
        aria-live="polite"
        style={{
          textAlign: "center",
          marginTop: 18,
          fontFamily: "var(--font-ui, sans-serif)",
          fontSize: "0.9rem",
          color: "var(--color-muted, #8F6672)",
        }}
      >
        {allPopped
          ? "All the memories are open!"
          : `${popped.size} / ${photos.length} balloons popped`}
      </p>
      {allPopped ? (
        <div style={{ textAlign: "center", marginTop: 10 }}>
          <button
            type="button"
            onClick={next}
            style={{
              border: "none",
              borderRadius: 999,
              padding: "12px 26px",
              background: "var(--color-accent, #A85A64)",
              color: "#fff",
              fontFamily: "var(--font-ui, sans-serif)",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Continue
          </button>
        </div>
      ) : null}
    </SceneFrame>
  );
}
