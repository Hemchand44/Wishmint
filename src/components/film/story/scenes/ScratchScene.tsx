"use client";

// ScratchScene — scratch the golden layer to reveal a secret message,
// shown right before the letter. Canvas 2D, no rAF loop: we only draw on
// pointer move, cap DPR, and sample coverage sparsely.

import { useCallback, useEffect, useRef, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import { normaliseSecretMessage } from "@/lib/film/activities";
import type { SceneProps } from "../types";

export function ScratchScene({ gift, next, markDone, reducedMotion }: SceneProps) {
  const message = normaliseSecretMessage(gift.secretMessage);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef(0);
  const [revealed, setRevealed] = useState(reducedMotion);
  const [coverage, setCoverage] = useState(0);

  const reveal = useCallback(() => {
    setRevealed(true);
    setCoverage(100);
    markDone();
  }, [markDone]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reveal();
      return;
    }
    ctx.scale(dpr, dpr);
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#D9B36C");
    grad.addColorStop(0.5, "#EAD9A8");
    grad.addColorStop(1, "#C9A24F");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "rgba(110,80,30,.75)";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Ungli se scratch karo", rect.width / 2, rect.height / 2 - 6);
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("neeche ek secret chhupa hai", rect.width / 2, rect.height / 2 + 16);
  }, [reducedMotion, reveal]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(clientX - rect.left, clientY - rect.top, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    strokesRef.current += 1;
    // Sparse coverage sample every 12 strokes — cheap on mobile.
    if (strokesRef.current % 12 === 0) {
      try {
        const step = 24;
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let clear = 0;
        let total = 0;
        for (let y = 0; y < canvas.height; y += step) {
          for (let x = 0; x < canvas.width; x += step) {
            total += 1;
            if (data[(y * canvas.width + x) * 4 + 3] === 0) clear += 1;
          }
        }
        const pct = total ? Math.round((clear / total) * 100) : 0;
        setCoverage(pct);
        if (pct >= 45) reveal();
      } catch {
        /* sampling is best-effort */
      }
    }
  };

  return (
    <SceneFrame kicker="Ek secret" title="Letter se pehle, ye scratch karo">
      <div style={{ padding: "0 20px", maxWidth: 360, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <div
          ref={wrapRef}
          style={{
            position: "relative",
            borderRadius: 18,
            overflow: "hidden",
            minHeight: 190,
            background: "rgba(255,255,255,.72)",
            boxShadow: "0 12px 30px rgba(90,40,50,.16)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            boxSizing: "border-box",
          }}
        >
          <p
            style={{
              margin: 0,
              textAlign: "center",
              fontFamily: "var(--font-heading, serif)",
              fontSize: "1.15rem",
              lineHeight: 1.55,
              color: "var(--color-ink, #2B1B1E)",
              opacity: revealed ? 1 : 0.25,
              transition: "opacity 400ms ease",
            }}
          >
            {message}
          </p>
          {!revealed ? (
            <canvas
              ref={canvasRef}
              aria-label="Scratch card. Use the reveal button if you cannot scratch."
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                touchAction: "none",
                cursor: "pointer",
              }}
              onPointerDown={(e) => {
                drawingRef.current = true;
                (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (drawingRef.current) scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                drawingRef.current = false;
              }}
              onPointerCancel={() => {
                drawingRef.current = false;
              }}
            />
          ) : null}
        </div>
        <div style={{ textAlign: "center", marginTop: 16 }}>
          {!revealed ? (
            <button
              type="button"
              onClick={reveal}
              style={{
                border: "1.5px solid var(--color-accent, #A85A64)",
                background: "transparent",
                color: "var(--color-accent, #A85A64)",
                borderRadius: 999,
                padding: "10px 22px",
                fontFamily: "var(--font-ui, sans-serif)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {coverage > 0 ? `Reveal karo (${coverage}%)` : "Reveal karo"}
            </button>
          ) : (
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
              Ab letter padho
            </button>
          )}
        </div>
      </div>
    </SceneFrame>
  );
}
