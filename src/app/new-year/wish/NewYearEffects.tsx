"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export function Snowfall() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: (i * 37.7) % 100,
        size: 3 + ((i * 13) % 6),
        duration: 9 + ((i * 7) % 10),
        delay: -((i * 3.1) % 14),
        opacity: 0.35 + ((i * 11) % 50) / 100,
      })),
    []
  );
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
        .ny-snow span { position: absolute; top: -12px; border-radius: 50%; background: #fff; animation-name: ny-fall; animation-timing-function: linear; animation-iteration-count: infinite; }
        @keyframes ny-fall { to { transform: translate3d(24px, 105dvh, 0); } }
        @media (prefers-reduced-motion: reduce) { .ny-snow { display: none; } }
      `}</style>
    </div>
  );
}


export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runningRef = useRef(false);
  const [bursts, setBursts] = useState(0);

  function launch() {
    const canvas = canvasRef.current;
    if (!canvas || runningRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    runningRef.current = true;
    setBursts((value) => value + 1);
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = [
      "#ffd166", "#e75480", "#ff8fab", "#7c6bd9", "#3fa7a0",
      "#4cc9f0", "#f2a541", "#ffffff", "#b8f26d",
    ];
    type Particle = {
      x: number; y: number; vx: number; vy: number;
      life: number; maxLife: number; color: string; size: number;
    };
    const particles: Particle[] = [];
    const spawnBurst = () => {
      const cx = canvas.width * (0.12 + Math.random() * 0.76);
      const cy = canvas.height * (0.1 + Math.random() * 0.38);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const color2 = colors[Math.floor(Math.random() * colors.length)];
      const count = 64;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.08;
        const speed = 1.8 + Math.random() * 3.9;
        const life = 80 + Math.random() * 55;
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life, maxLife: life,
          color: i % 3 === 0 ? color2 : color,
          size: 1.8 + Math.random() * 1.8,
        });
      }
    };
    // Longer show: waves of bursts over ~6 seconds
    const waveTimers: number[] = [];
    for (let wave = 0; wave < 9; wave += 1) {
      waveTimers.push(
        window.setTimeout(() => {
          spawnBurst();
          if (wave % 3 === 2) spawnBurst();
        }, wave * 650)
      );
    }
    let frame = 0;
    const tick = () => {
      frame += 1;
      // soft trails instead of a hard clear
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.985;
        particle.vy = particle.vy * 0.985 + 0.035;
        particle.life -= 1;
        if (particle.life > 0) {
          const twinkle = 0.65 + 0.35 * Math.sin(frame * 0.6 + particle.x);
          ctx.globalAlpha = Math.max((particle.life / particle.maxLife) * twinkle, 0);
          ctx.fillStyle = particle.color;
          ctx.shadowColor = particle.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if (frame < 460) {
        window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        runningRef.current = false;
      }
    };
    window.requestAnimationFrame(tick);
  }

  // Finale feeling: fireworks start on their own shortly after opening
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(launch, 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 2,
        }}
      />
      <button
        type="button"
        onClick={launch}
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
        Light the fireworks again
      </button>
      {bursts > 0 ? (
        <p style={{ color: "#dbe2ff", margin: "10px 0 0" }}>
          For you, the sky should celebrate longer. ({bursts})
        </p>
      ) : null}
    </div>
  );
}

