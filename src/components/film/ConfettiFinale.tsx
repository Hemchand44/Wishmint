"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  width: number;
  height: number;
  color: string;
  type: "rect" | "ribbon" | "dot";
  opacity: number;
  life: number; // 0–1
}

interface ConfettiFinaleProps {
  recipientName: string;
  lang?: string;
  giftSlug?: string;
  onSave?: () => void;
  onCreateNew?: () => void;
}

const PALETTE = [
  "#A85A64",
  "#E7A7B0",
  "#E9C98B",
  "#BFE3D0",
  "#8F4650",
];

function getParticleCount() {
  if (typeof window === "undefined") return 80;
  return window.innerWidth >= 1024 ? 140 : 80;
}

function createParticle(canvas: HTMLCanvasElement, corner: "left" | "right"): Particle {
  const x = corner === "left" ? canvas.width * 0.1 : canvas.width * 0.9;
  const spread = (Math.random() - 0.5) * Math.PI * 0.7;
  const angle = corner === "left"
    ? -Math.PI / 4 + spread
    : -Math.PI * 3 / 4 + spread;
  const speed = 2 + Math.random() * 4;
  const type = Math.random() < 0.5 ? "rect" : Math.random() < 0.7 ? "ribbon" : "dot";
  const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];

  return {
    x,
    y: canvas.height * 0.05,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.15,
    width: type === "dot" ? 5 + Math.random() * 4 : 6 + Math.random() * 8,
    height: type === "ribbon" ? 14 + Math.random() * 10 : type === "rect" ? 7 + Math.random() * 6 : 5,
    color,
    type,
    opacity: 1,
    life: 1,
  };
}

/**
 * ConfettiFinale
 *
 * The final scene. "Happy Birthday [Name]" animates in,
 * then confetti bursts from top corners 700ms later.
 * Canvas-based, no library, ~80 mobile / ~140 desktop particles.
 * Soft golden/cream/rose palette from theme tokens.
 * pointer-events: none on canvas so buttons remain tappable.
 * prefers-reduced-motion: no confetti — golden glow behind name instead.
 */
export function ConfettiFinale({
  recipientName,
  lang = "en",
  giftSlug,
  onSave,
  onCreateNew,
}: ConfettiFinaleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const [nameVisible, setNameVisible] = useState(false);
  const [buttonsVisible, setButtonsVisible] = useState(false);
  const [celebrateCount, setCelebrateCount] = useState(0);

  // Recipient rating state
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [rated, setRated] = useState(() => {
    if (typeof window !== "undefined" && giftSlug) {
      return !!localStorage.getItem(`wm_rated_${giftSlug}`);
    }
    return false;
  });
  const [submittingRating, setSubmittingRating] = useState(false);

  const handleSendRating = async (starsToSubmit?: number) => {
    const finalRating = starsToSubmit || userRating;
    if (finalRating < 1 || finalRating > 5) return;
    setSubmittingRating(true);
    try {
      await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: finalRating,
          authorName: recipientName || "Birthday Star",
          role: "Recipient",
          giftSlug,
        }),
      });
      setRated(true);
      if (giftSlug && typeof window !== "undefined") {
        localStorage.setItem(`wm_rated_${giftSlug}`, "true");
      }
    } catch (e) {
      console.error("Failed to submit rating", e);
    } finally {
      setSubmittingRating(false);
    }
  };

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const launchConfetti = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;
    const count = getParticleCount();
    particlesRef.current = [
      ...Array.from({ length: Math.floor(count / 2) }, () => createParticle(canvas, "left")),
      ...Array.from({ length: Math.floor(count / 2) }, () => createParticle(canvas, "right")),
    ];

    const GRAVITY = 0.06;
    const DRIFT = 0.015;
    const MIN_FPS_THRESHOLD = 30;
    let lastFrameTime = performance.now();
    let frameCount = 0;
    let fpsAccum = 0;
    let reducedMode = false;

    const tick = (now: number) => {
      const dt = now - lastFrameTime;
      lastFrameTime = now;
      frameCount++;
      fpsAccum += 1000 / dt;
      if (frameCount % 30 === 0) {
        const avgFps = fpsAccum / 30;
        fpsAccum = 0;
        if (avgFps < MIN_FPS_THRESHOLD && !reducedMode) {
          reducedMode = true;
          particlesRef.current = particlesRef.current.slice(0, Math.floor(particlesRef.current.length / 2));
        }
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = 0;
      for (const p of particlesRef.current) {
        p.vy += GRAVITY;
        p.vx += (Math.random() - 0.5) * DRIFT;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.life = Math.max(0, p.life - 0.003);
        p.opacity = p.life;

        if (p.life > 0 && p.y < canvas.height + 40) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);

          // Resolve CSS var colours to fallback for canvas
          const color = p.color;
          ctx.fillStyle = color;

          if (p.type === "dot") {
            ctx.beginPath();
            ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.roundRect(-p.width / 2, -p.height / 2, p.width, p.height, 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (alive > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [prefersReduced]);

  // Sequence: name → confetti (700ms later) → buttons
  useEffect(() => {
    const t1 = setTimeout(() => setNameVisible(true), 200);
    const t2 = setTimeout(() => {
      launchConfetti();
      setButtonsVisible(true);
    }, 900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [launchConfetti]);

  // Resize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const handleCelebrateAgain = () => {
    if (celebrateCount >= 1) return;
    setCelebrateCount((n) => n + 1);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    launchConfetti();
  };

  const isDevanagari = lang === "hi" || lang === "mr" || lang === "ne";
  const finaleText = isDevanagari
    ? `जन्मदिन मुबारक हो, ${recipientName}`
    : `Happy Birthday, ${recipientName}`;

  return (
    <div
      className="relative flex flex-col items-center justify-center w-full min-h-dvh overflow-x-hidden overflow-y-auto py-12 box-sizing:border-box"
      style={{ background: "var(--color-bg)" }}
    >
      {/* Confetti canvas — behind everything, pointer-events: none */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 1 }}
        aria-hidden="true"
      />

      {/* Glow behind name (prefers-reduced-motion or always soft) */}
      {(prefersReduced || nameVisible) && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
          style={{
            width: "min(80vw, 500px)",
            height: "min(80vw, 500px)",
            background: `radial-gradient(circle, rgba(214,120,130,0.18) 0%, transparent 70%)`,
            opacity: prefersReduced ? 0.12 : 0.06,
            filter: "blur(40px)",
            zIndex: 2,
          }}
          aria-hidden="true"
        />
      )}

      {/* Main content */}
      <div
        className="relative flex flex-col items-center gap-8 px-6 text-center"
        style={{ zIndex: 10 }}
      >
        {/* Happy Birthday headline */}
        <h1
          lang={lang}
          className="leading-none"
          style={{
            fontFamily: isDevanagari
              ? "var(--font-display-deva), var(--font-display), serif"
              : "var(--font-display), var(--font-display-deva), serif",
            fontSize: "var(--type-display-xl)",
            fontWeight: 300,
            color: "var(--color-text-dark)",
            opacity: nameVisible ? 1 : 0,
            transform: nameVisible ? "translateY(0)" : "translateY(16px)",
            transition: [
              "opacity 700ms var(--ease-cinematic)",
              "transform 700ms var(--ease-cinematic)",
            ].join(", "),
          }}
        >
          {finaleText}
        </h1>

        {/* Action buttons */}
        {buttonsVisible && (
          <div
            className="flex flex-col sm:flex-row items-center gap-3"
            style={{
              opacity: 1,
              transition: "opacity 500ms var(--ease-default)",
            }}
          >
            {onSave && (
              <button
                onClick={onSave}
                className="px-6 py-3 rounded-full font-medium transition-all duration-200 min-h-[44px]"
                style={{
                  background: "var(--theme-accent, var(--color-accent))",
                  color: "var(--color-bg)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-md)",
                  transitionTimingFunction: "var(--ease-default)",
                }}
              >
                Save this memory
              </button>
            )}
            {onCreateNew && (
              <button
                onClick={onCreateNew}
                className="px-6 py-3 rounded-full border transition-all duration-200 min-h-[44px]"
                style={{
                  borderColor: "var(--theme-accent-text, var(--color-accent-strong))",
                  color: "var(--theme-accent-text, var(--color-accent-strong))",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-md)",
                  background: "transparent",
                  transitionTimingFunction: "var(--ease-default)",
                }}
              >
                Create one for someone
              </button>
            )}
          </div>
        )}

        {/* Recipient Rating prompt */}
        {buttonsVisible && (
          <div
            className="flex flex-col items-center gap-2 p-3.5 rounded-2xl max-w-xs w-full transition-all duration-300"
            style={{
              background: "var(--color-surface)",
              backdropFilter: "blur(12px)",
              border: "1px solid var(--color-line)",
              boxShadow: "var(--shadow-soft)",
            }}
          >
            {rated ? (
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--font-ui)",
                  fontSize: "0.8125rem",
                  color: "var(--color-accent-strong)",
                  fontWeight: 500,
                }}
              >
                Thank you for rating your surprise! ❤️
              </p>
            ) : (
              <>
                <p
                  style={{
                    margin: 0,
                    fontFamily: "var(--font-ui)",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    color: "var(--color-ink-strong)",
                  }}
                >
                  How did this letter make you feel?
                </p>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rate your surprise">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating ?? userRating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        onClick={() => {
                          setUserRating(star);
                          void handleSendRating(star);
                        }}
                        aria-label={`${star} star${star > 1 ? "s" : ""}`}
                        disabled={submittingRating}
                      >
                        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                            fill={active ? "#E5A83B" : "rgba(229, 168, 59, 0.25)"}
                            stroke="#E5A83B"
                            strokeWidth="1.2"
                          />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Celebrate again */}
        {buttonsVisible && celebrateCount < 1 && (
          <button
            onClick={handleCelebrateAgain}
            className="underline underline-offset-4 transition-opacity duration-200"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
            }}
            aria-label="Replay confetti"
          >
            Celebrate again
          </button>
        )}
      </div>
    </div>
  );
}
