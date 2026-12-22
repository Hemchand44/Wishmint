"use client";

// ScratchScene — scratch the blush love-note layer to reveal a secret,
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
    const W = rect.width;
    const H = rect.height;
    // Soft blush surface, matching the promise wheel's pink palette.
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#FFE3EE");
    grad.addColorStop(0.55, "#FFC2D6");
    grad.addColorStop(1, "#FF9EBE");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Tiny heart path centred at (x, y) with the given size.
    const heart = (x: number, y: number, size: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y + size * 0.9);
      ctx.bezierCurveTo(x - size * 1.3, y + size * 0.1, x - size * 0.7, y - size, x, y - size * 0.35);
      ctx.bezierCurveTo(x + size * 0.7, y - size, x + size * 1.3, y + size * 0.1, x, y + size * 0.9);
      ctx.closePath();
    };

    // Pre-rendered pattern, drawn once: faint hearts + tiny sparkles.
    for (let row = 0, y = 18; y < H; row += 1, y += 34) {
      for (let x = row % 2 ? 34 : 16; x < W; x += 36) {
        ctx.fillStyle = "rgba(255,255,255,.38)";
        heart(x, y, 5);
        ctx.fill();
        ctx.fillStyle = "rgba(194,24,91,.10)";
        heart(x + 17, y + 15, 4);
        ctx.fill();
      }
    }
    ctx.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < 26; i += 1) {
      const x = ((i * 67) % 100) / 100 * W;
      const y = ((i * 41 + 13) % 100) / 100 * H;
      ctx.beginPath();
      ctx.arc(x, y, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stitched inner border, like a hand-sewn love note.
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.roundRect(10, 10, W - 20, H - 20, 16);
    ctx.stroke();
    ctx.setLineDash([]);

    // Wax-seal heart in the centre.
    const cx = W / 2;
    const cy = H / 2 - 26;
    const seal = ctx.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, 30);
    seal.addColorStop(0, "#F06292");
    seal.addColorStop(1, "#C2185B");
    ctx.fillStyle = seal;
    ctx.beginPath();
    ctx.arc(cx, cy, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FFF5F9";
    heart(cx, cy + 1, 10);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#880E4F";
    ctx.font = "italic 600 17px Georgia, 'Times New Roman', serif";
    ctx.fillText("Scratch gently,", cx, cy + 52);
    ctx.font = "italic 14px Georgia, 'Times New Roman', serif";
    ctx.fillStyle = "rgba(136,14,79,.82)";
    ctx.fillText("my love is underneath", cx, cy + 72);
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
    <SceneFrame kicker="A little secret" title="Before the letter, a little secret">
      <div style={{ padding: "0 20px", maxWidth: 360, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <div
          ref={wrapRef}
          style={{
            position: "relative",
            borderRadius: 24,
            overflow: "hidden",
            minHeight: 200,
            background: "linear-gradient(150deg, #FFF9F3 0%, #FFF0F5 60%, #FFE3EE 100%)",
            border: "1px solid rgba(240,98,146,.35)",
            boxShadow: "0 16px 36px rgba(194,24,91,.20)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            boxSizing: "border-box",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              aria-hidden="true"
              style={{
                color: "#E75480",
                fontSize: 20,
                lineHeight: 1,
                marginBottom: 10,
                opacity: revealed ? 1 : 0.25,
                transition: "opacity 400ms ease",
              }}
            >
              ♥
            </div>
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
          </div>
          {!revealed ? (
            <canvas
              ref={canvasRef}
              aria-label="Scratch the love note to reveal a secret. Use the reveal button if you cannot scratch."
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
                border: "1.5px solid #E75480",
                background: "rgba(255,255,255,.65)",
                color: "#AD1457",
                borderRadius: 999,
                padding: "10px 22px",
                fontFamily: "var(--font-ui, sans-serif)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {coverage > 0 ? `Reveal the secret (${coverage}%)` : "Reveal the secret"}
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
              Now read the letter
            </button>
          )}
        </div>
      </div>
    </SceneFrame>
  );
}
