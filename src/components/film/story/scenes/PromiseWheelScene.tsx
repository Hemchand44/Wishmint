"use client";

// PromiseWheelScene — spin the wheel at the end of the film and land on a
// promise. Wheel artwork is the founder-supplied pink six-segment image;
// labels, pointer and hub are code so promises stay editable. Pure CSS
// transform transition, no animation loop.

import { useMemo, useRef, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import { normalisePromiseOptions } from "@/lib/film/activities";
import { PROMISE_WHEEL_IMAGE } from "./promiseWheelImage";
import type { SceneProps } from "../types";

// The artwork has exactly six segments: a pink segment centred at the top,
// then white, pink, white, pink, white going clockwise.
const SEGMENTS = 6;
const SEG = 360 / SEGMENTS;

export function PromiseWheelScene({ gift, next, markDone, reducedMotion }: SceneProps) {
  const options = useMemo(
    () => normalisePromiseOptions(gift.promiseOptions),
    [gift.promiseOptions]
  );
  // Map the sender's 2-6 promises onto the six artwork segments.
  const segmentLabels = useMemo(
    () => Array.from({ length: SEGMENTS }, (_, i) => options[i % options.length]),
    [options]
  );
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const spin = () => {
    if (spinning) return;
    const winner = Math.floor(Math.random() * SEGMENTS);
    // Pointer is fixed at the top and segment 0 starts centred at the top,
    // so rotate segment `winner`'s centre back under the pointer.
    const target = 360 * 5 - winner * SEG;
    const base = rotation - (rotation % 360);
    const final = base + target;
    setResult(null);
    if (reducedMotion) {
      setRotation(final);
      setResult(segmentLabels[winner]);
      markDone();
      return;
    }
    setSpinning(true);
    setRotation(final);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setSpinning(false);
      setResult(segmentLabels[winner]);
      markDone();
    }, 3400);
  };

  return (
    <SceneFrame kicker="Promise wheel" title="Spin the wheel, win a promise">
      <div
        style={{
          position: "relative",
          margin: "0 12px",
          padding: "22px 0 30px",
          borderRadius: 28,
          background:
            "radial-gradient(120% 90% at 50% 0%, #FFF5F9 0%, #FFE0EE 45%, #FFC9DE 100%)",
          boxShadow: "inset 0 0 0 1px rgba(244,63,127,.14)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "0 20px",
          }}
        >
          {/* Fixed pointer — does not rotate with the wheel */}
          <div
            aria-hidden="true"
            style={{
              width: 0,
              height: 0,
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "20px solid #E91E63",
              filter: "drop-shadow(0 2px 3px rgba(160,20,80,.35))",
              zIndex: 3,
              marginBottom: -10,
            }}
          />
          <div style={{ position: "relative", width: "min(78vw, 300px)", height: "min(78vw, 300px)" }}>
          <div
            role="img"
            aria-label={`Promise wheel with options: ${options.join(", ")}`}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? "transform 3400ms cubic-bezier(.12,.8,.08,1)"
                : "none",
              willChange: spinning ? "transform" : undefined,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PROMISE_WHEEL_IMAGE}
              alt=""
              aria-hidden="true"
              width={595}
              height={600}
              loading="lazy"
              decoding="async"
              draggable={false}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "contain",
                filter: "drop-shadow(0 16px 28px rgba(214,40,110,.30))",
                userSelect: "none",
              }}
            />
            {segmentLabels.map((label, i) => {
              // Segment centre angle, clockwise from the top.
              const angle = i * SEG;
              const rad = (angle * Math.PI) / 180;
              // Label centre sits 30% of the wheel width from the hub,
              // midway between hub and rim, inside its own segment.
              const cx = 50 + 30 * Math.sin(rad);
              const cy = 50 - 30 * Math.cos(rad);
              // Tangential text (along the rim), flipped on the left/bottom
              // half so no label is ever upside down.
              let tilt = angle;
              if (tilt > 90 && tilt < 270) tilt -= 180;
              const onPink = i % 2 === 0;
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: `${cx}%`,
                    top: `${cy}%`,
                    width: "27%",
                    transform: `translate(-50%, -50%) rotate(${tilt}deg)`,
                    display: "-webkit-box",
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: 2,
                    overflow: "hidden",
                    overflowWrap: "break-word",
                    fontSize: 12.5,
                    lineHeight: 1.15,
                    fontWeight: 800,
                    letterSpacing: 0.2,
                    fontFamily: "var(--font-ui, sans-serif)",
                    color: onPink ? "#FFFFFF" : "#AD1457",
                    textShadow: onPink
                      ? "0 1px 3px rgba(120,5,55,.65), 0 0 2px rgba(120,5,55,.45)"
                      : "0 1px 2px rgba(255,255,255,.9)",
                    textAlign: "center",
                    pointerEvents: "none",
                  }}
                >
                  {label}
                </span>
              );
            })}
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
                boxShadow: "0 4px 14px rgba(160,20,80,.30)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                color: "#E91E63",
              }}
            >
              ♥
            </span>
          </div>
          {/* Teddies sitting at the wheel's bottom corners */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/decor/teddy.svg"
            alt=""
            aria-hidden="true"
            width={72}
            height={72}
            loading="lazy"
            decoding="async"
            style={{
              position: "absolute",
              left: -16,
              bottom: -18,
              width: 72,
              height: "auto",
              zIndex: 4,
              pointerEvents: "none",
              userSelect: "none",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/decor/teddy.svg"
            alt=""
            aria-hidden="true"
            width={72}
            height={72}
            loading="lazy"
            decoding="async"
            style={{
              position: "absolute",
              right: -16,
              bottom: -18,
              width: 72,
              height: "auto",
              transform: "scaleX(-1)",
              zIndex: 4,
              pointerEvents: "none",
              userSelect: "none",
            }}
          />
          </div>


          <p
            aria-live="polite"
            style={{
              minHeight: 28,
              marginTop: 30,
              textAlign: "center",
              fontFamily: "var(--font-heading, serif)",
              fontSize: "1.2rem",
              color: "#5A1030",
            }}
          >
            {result
              ? `Your promise: ${result}`
              : spinning
                ? "Spinning…"
                : "A promise is waiting for you"}
          </p>

          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 8,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              onClick={spin}
              disabled={spinning}
              style={{
                border: "none",
                borderRadius: 999,
                padding: "12px 26px",
                background: "#E91E63",
                color: "#fff",
                fontFamily: "var(--font-ui, sans-serif)",
                fontWeight: 600,
                cursor: spinning ? "wait" : "pointer",
                opacity: spinning ? 0.65 : 1,
                boxShadow: "0 8px 20px rgba(233,30,99,.35)",
              }}
            >
              {result ? "Spin again" : "Spin the wheel"}
            </button>
            {result ? (
              <button
                type="button"
                onClick={next}
                style={{
                  border: "1.5px solid #E91E63",
                  background: "rgba(255,255,255,.75)",
                  color: "#C2185B",
                  borderRadius: 999,
                  padding: "12px 24px",
                  fontFamily: "var(--font-ui, sans-serif)",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Send a reply
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </SceneFrame>
  );
}
