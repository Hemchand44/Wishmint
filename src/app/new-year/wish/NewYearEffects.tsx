"use client";

import { useEffect, useMemo, useRef, useState } from "react";

function weakDevice() {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (
    (nav.hardwareConcurrency ?? 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 2 ||
    window.innerWidth < 480
  );
}

export function Snowfall() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setCount(weakDevice() ? 10 : 18);
  }, []);
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37.7) % 100,
        size: 3 + ((i * 13) % 5),
        duration: 11 + ((i * 7) % 9),
        delay: -((i * 3.1) % 14),
        opacity: 0.35 + ((i * 11) % 45) / 100,
      })),
    [count]
  );
  if (!count) return null;
  return (
    <div aria-hidden="true" className="ny-snow">
      {flakes.map((flake, i) => (
        <span
          key={i}
          style={{
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
          }}
        />
      ))}
      <style>{`
        .ny-snow { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 1; }
        .ny-snow span { position: absolute; top: -12px; border-radius: 50%; background: #fff; will-change: transform; animation-name: ny-fall; animation-timing-function: linear; animation-iteration-count: infinite; }
        @keyframes ny-fall { to { transform: translate3d(18px, 105dvh, 0); } }
        @media (prefers-reduced-motion: reduce) { .ny-snow { display: none; } }
      `}</style>
    </div>
  );
}

export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runningRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [bursts, setBursts] = useState(0);

  function launch(small = false) {
    const canvas = canvasRef.current;
    if (!canvas || runningRef.current || document.hidden) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    runningRef.current = true;
    if (!small) setBursts((value) => value + 1);

    // Internal resolution capped well below screen size (DPR 1, 0.6 scale):
    // a full-screen retina canvas was the main source of jank on phones.
    const scale = 0.6;
    const width = Math.min(window.innerWidth, 900);
    const height = Math.min(window.innerHeight, 760);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const weak = weakDevice();
    const colors = [
      "#ffd166", "#e75480", "#ff8fab", "#7c6bd9", "#3fa7a0",
      "#4cc9f0", "#f2a541", "#ffffff", "#b8f26d",
    ];

    type Particle = {
      x: number; y: number; vx: number; vy: number;
      life: number; maxLife: number; color: string; size: number;
    };
    const particles: Particle[] = [];
    // Balanced show: fuller than the ultra-light version (~260 particles
    // over 6 waves) but still far below the original heavy version.
    const perBurst = small ? 24 : weak ? 32 : 44;

    const spawnBurst = () => {
      const cx = canvas.width * (0.12 + Math.random() * 0.76);
      const cy = canvas.height * (0.1 + Math.random() * 0.4);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const accent = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < perBurst; i += 1) {
        const angle = (i / perBurst) * Math.PI * 2 + Math.random() * 0.12;
        const speed = (1.5 + Math.random() * 3.1) * scale;
        const life = 55 + Math.random() * 40;
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life, maxLife: life,
          color: i % 5 === 0 ? accent : color,
          size: 1.8 + Math.random() * 1.7,
        });
      }
    };

    const waves = small ? 2 : 6;
    const timers: number[] = [];
    for (let wave = 0; wave < waves; wave += 1) {
      timers.push(window.setTimeout(spawnBurst, wave * 650));
    }

    let raf = 0;
    let frames = 0;
    const maxFrames = small ? 170 : 330;

    const stop = () => {
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      runningRef.current = false;
      document.removeEventListener("visibilitychange", onHidden);
      cleanupRef.current = null;
    };
    const onHidden = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", onHidden);
    cleanupRef.current = stop;

    const tick = () => {
      frames += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.02;
        p.life -= 1;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const alpha = Math.max(p.life / p.maxLife, 0);
        ctx.fillStyle = p.color;
        // Soft halo from a larger faint dot instead of shadowBlur,
        // which is the most expensive canvas operation on phones.
        ctx.globalAlpha = alpha * 0.22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Loop ends with the show: idle page uses zero CPU.
      if (frames < maxFrames && (particles.length > 0 || frames < waves * 40)) {
        raf = requestAnimationFrame(tick);
      } else {
        stop();
      }
    };
    raf = requestAnimationFrame(tick);
  }

  // Gentle welcome only: small show after the page has settled.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => launch(true), 2500);
    return () => {
      window.clearTimeout(timer);
      cleanupRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />
      <button
        type="button"
        onClick={() => launch(false)}
        style={{
          padding: "14px 26px",
          borderRadius: 999,
          border: "none",
          background: "linear-gradient(135deg, #f2a541, #e4572e)",
          color: "#fff",
          fontSize: 16,
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 12px 28px rgba(228, 87, 46, 0.4)",
        }}
      >
        Light the fireworks
      </button>
      {bursts > 0 ? (
        <p style={{ color: "#dbe2ff", margin: "10px 0 0" }}>
          For you, the sky should celebrate longer. ({bursts})
        </p>
      ) : null}
    </div>
  );
}
