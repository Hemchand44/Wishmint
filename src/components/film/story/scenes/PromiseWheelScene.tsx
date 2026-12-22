"use client";

// PromiseWheelScene — spin the wheel at the end of the film and land on a
// promise. Pure CSS transform transition, no animation loop.

import { useMemo, useRef, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import { normalisePromiseOptions } from "@/lib/film/activities";
import type { SceneProps } from "../types";

const SEGMENT_COLORS = ["#E9B7C0", "#F4E3C8", "#C9D8C0", "#F0D3D9", "#D8CBE8", "#F6DFC0"];

export function PromiseWheelScene({ gift, next, markDone, reducedMotion }: SceneProps) {
  const options = useMemo(
    () => normalisePromiseOptions(gift.promiseOptions),
    [gift.promiseOptions]
  );
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const seg = 360 / options.length;
  const gradient = options
    .map((_, i) => `${SEGMENT_COLORS[i % SEGMENT_COLORS.length]} ${i * seg}deg ${(i + 1) * seg}deg`)
    .join(", ");

  const spin = () => {
    if (spinning) return;
    const winner = Math.floor(Math.random() * options.length);
    // Pointer is at the top; land the winner segment centre under it.
    const target = 360 * 5 + (360 - (winner * seg + seg / 2));
    const base = rotation - (rotation % 360);
    const final = base + target;
    setResult(null);
    if (reducedMotion) {
      setRotation(final);
      setResult(options[winner]);
      markDone();
      return;
    }
    setSpinning(true);
    setRotation(final);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setSpinning(false);
      setResult(options[winner]);
      markDone();
    }, 3400);
  };

  return (
    <SceneFrame kicker="Promise wheel" title="Wheel ghumao, promise pao">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "0 20px" }}>
        <div aria-hidden="true" style={{ width: 0, height: 0, borderLeft: "11px solid transparent", borderRight: "11px solid transparent", borderTop: "18px solid var(--color-accent, #A85A64)", zIndex: 2, marginBottom: -8 }} />
        <div
          role="img"
          aria-label={`Promise wheel with options: ${options.join(", ")}`}
          style={{
            position: "relative",
            width: "min(78vw, 300px)",
            height: "min(78vw, 300px)",
            borderRadius: "50%",
            background: `conic-gradient(from -${seg / 2}deg, ${gradient})`,
            boxShadow: "0 16px 36px rgba(90,40,50,.22), inset 0 0 0 6px rgba(255,255,255,.65)",
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 3400ms cubic-bezier(.12,.8,.08,1)" : "none",
            willChange: spinning ? "transform" : undefined,
          }}
        >
          {options.map((opt, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: "42%",
                transformOrigin: "0 50%",
                transform: `rotate(${i * seg}deg) translateX(18%)`,
                fontSize: 11,
                lineHeight: 1.25,
                fontWeight: 600,
                fontFamily: "var(--font-ui, sans-serif)",
                color: "#5A343C",
                textAlign: "left",
              }}
            >
              {opt}
            </span>
          ))}
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 54,
              height: 54,
              marginLeft: -27,
              marginTop: -27,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: "0 4px 14px rgba(90,40,50,.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
            }}
          >
            ♥
          </span>
        </div>

        <p aria-live="polite" style={{ minHeight: 28, marginTop: 18, textAlign: "center", fontFamily: "var(--font-heading, serif)", fontSize: "1.2rem", color: "var(--color-ink, #2B1B1E)" }}>
          {result ? `Tumhara promise: ${result}` : spinning ? "Ghoom raha hai…" : "Ek promise tumhara intezaar kar raha hai"}
        </p>

        <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
            onClick={spin}
            disabled={spinning}
            style={{
              border: "none",
              borderRadius: 999,
              padding: "12px 26px",
              background: "var(--color-accent, #A85A64)",
              color: "#fff",
              fontFamily: "var(--font-ui, sans-serif)",
              fontWeight: 600,
              cursor: spinning ? "wait" : "pointer",
              opacity: spinning ? 0.65 : 1,
            }}
          >
            {result ? "Phir se ghumao" : "Wheel ghumao"}
          </button>
          {result ? (
            <button
              type="button"
              onClick={next}
              style={{
                border: "1.5px solid var(--color-accent, #A85A64)",
                background: "transparent",
                color: "var(--color-accent, #A85A64)",
                borderRadius: 999,
                padding: "12px 24px",
                fontFamily: "var(--font-ui, sans-serif)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reply bhejo
            </button>
          ) : null}
        </div>
      </div>
    </SceneFrame>
  );
}
