"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

const MESSAGES: Record<string, { title: string; body: string; secret: string }> = {
  Girlfriend: {
    title: "For the girl who made my year",
    body: "This year had a thousand ordinary days, and you made every one of them feel like something. Next year, I just want more of us — more laughter, more late-night talks, more reasons to smile at my phone. Happy New Year, my love.",
    secret: "Secret: you are still my favourite notification.",
  },
  Boyfriend: {
    title: "For the boy who made my year",
    body: "Somewhere between all the ordinary days, you became my favourite part of every single one. Next year I want more us — more laughter, more plans, more you. Happy New Year, my love.",
    secret: "Secret: your smile is still my favourite view.",
  },
  Wife: {
    title: "For my favourite person, always",
    body: "Another year of us — of small kindnesses, shared chai, and choosing each other every day. Thank you for making a home out of my life. Here is to the next chapter, together. Happy New Year.",
    secret: "Secret: I would choose you again, every time.",
  },
  Husband: {
    title: "For my favourite person, always",
    body: "Another year of us — of quiet support, shared laughter, and choosing each other every day. Thank you for everything you carry without saying a word. Here is to our next chapter. Happy New Year.",
    secret: "Secret: home is wherever you are.",
  },
  "Best Friend": {
    title: "For my partner in every crime",
    body: "We survived another year of bad decisions and great stories. Thank you for always picking up the phone, always showing up, always knowing. Next year: same us, bigger plans. Happy New Year!",
    secret: "Secret: you know too much. We are friends for life now.",
  },
  Mother: {
    title: "For the heart of our home",
    body: "Everything good in my life started with you. Thank you for your prayers, your food, your patience and your endless love. This year, I wish you health, rest and every happiness you gave us. Happy New Year, Maa.",
    secret: "Secret: your blessings are my superpower.",
  },
  Father: {
    title: "For the strongest person I know",
    body: "You never said much, but you did everything. Thank you for every sacrifice I noticed, and the many I probably did not. This year I wish you health, peace and pride in how far we have come. Happy New Year, Papa.",
    secret: "Secret: I still want to make you proud, every day.",
  },
  Sister: {
    title: "For my first friend",
    body: "From fighting over the remote to sharing every secret — you have been there through all of it. This year, may you get everything you quietly wished for. Happy New Year!",
    secret: "Secret: you are stuck with me forever. Sorry, not sorry.",
  },
  Brother: {
    title: "For my lifelong teammate",
    body: "We have fought, laughed and covered for each other through everything. This year, may your hard work pay off bigger than you imagine. Happy New Year, bhai.",
    secret: "Secret: I would still share my last bite with you. Maybe.",
  },
  Friend: {
    title: "For a truly good friend",
    body: "Good friends make ordinary years feel special, and you did exactly that. Thank you for the laughs and the support. Here is to more of both this year. Happy New Year!",
    secret: "Secret: this year, we are actually meeting. No excuses.",
  },
  Family: {
    title: "For my whole world",
    body: "Home is not a place, it is all of you. Thank you for a year of love, food, noise and warmth. May this year bring our family health, happiness and many more reasons to gather. Happy New Year!",
    secret: "Secret: family time is still my favourite plan.",
  },
};

const BALLOON_WISHES = ["Health", "Love", "Success", "Peace", "Laughter", "Luck"];
const BALLOON_COLORS = ["#e75480", "#f2a541", "#7c6bd9", "#3fa7a0", "#e4572e", "#4a90d9"];

function Snowfall() {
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

function Snowman() {
  const [dancing, setDancing] = useState(false);
  const [taps, setTaps] = useState(0);
  const lines = [
    "Tap me!",
    "Hehe, that tickles!",
    "One more time!",
    "Okay, now I am dancing!",
    "Happy New Year!",
  ];
  return (
    <div style={{ textAlign: "center" }}>
      <button
        type="button"
        aria-label="Tap the snowman"
        onClick={() => {
          setTaps((value) => value + 1);
          setDancing(true);
          window.setTimeout(() => setDancing(false), 900);
        }}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          transform: dancing ? "rotate(-6deg) translateY(-8px)" : "none",
          transition: "transform 0.25s ease",
        }}
      >
        <svg width="150" height="190" viewBox="0 0 150 190" role="img" aria-label="Snowman">
          <ellipse cx="75" cy="180" rx="58" ry="8" fill="rgba(255,255,255,0.25)" />
          <circle cx="75" cy="138" r="42" fill="#ffffff" />
          <circle cx="75" cy="82" r="30" fill="#ffffff" />
          <circle cx="75" cy="40" r="22" fill="#ffffff" />
          <circle cx="67" cy="36" r="3" fill="#1d2440" />
          <circle cx="83" cy="36" r="3" fill="#1d2440" />
          <polygon points="75,40 96,45 75,50" fill="#f28c28" />
          <path d="M64 52 Q75 60 86 52" stroke="#1d2440" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="52" y="6" width="46" height="10" rx="4" fill="#b83a6e" />
          <rect x="60" y="-14" width="30" height="24" rx="4" fill="#b83a6e" transform="translate(0 16)" />
          <path d="M48 62 Q75 74 102 62 L102 76 Q75 88 48 76 Z" fill="#e75480" />
          <rect x="92" y="70" width="12" height="30" rx="5" fill="#e75480" transform="rotate(8 98 85)" />
          <circle cx="75" cy="96" r="4" fill="#1d2440" />
          <circle cx="75" cy="116" r="4" fill="#1d2440" />
          <circle cx="75" cy="136" r="4" fill="#1d2440" />
          <path d="M40 92 L12 70 M12 70 L4 62 M12 70 L6 78" stroke="#8a5a33" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M110 92 L138 66 M138 66 L146 58 M138 66 L146 72" stroke="#8a5a33" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      </button>
      <p style={{ margin: "6px 0 0", color: "#ffd9a0", fontWeight: 600 }}>
        {lines[Math.min(taps, lines.length - 1)]}
      </p>
    </div>
  );
}

function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [bursts, setBursts] = useState(0);

  function launch() {
    setBursts((value) => value + 1);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#ffd166", "#e75480", "#7c6bd9", "#3fa7a0", "#ffffff"];
    type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string };
    const particles: Particle[] = [];
    for (let burst = 0; burst < 3; burst += 1) {
      const cx = canvas.width * (0.25 + Math.random() * 0.5);
      const cy = canvas.height * (0.15 + Math.random() * 0.3);
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 42; i += 1) {
        const angle = (i / 42) * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 55 + Math.random() * 25,
          color,
        });
      }
    }
    let frame = 0;
    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.045;
        particle.life -= 1;
        if (particle.life > 0) {
          ctx.globalAlpha = Math.max(particle.life / 70, 0);
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (frame < 90) window.requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    window.requestAnimationFrame(tick);
  }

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
        Light the fireworks
      </button>
      {bursts > 0 ? (
        <p style={{ color: "#dbe2ff", margin: "10px 0 0" }}>
          Again! Again! ({bursts})
        </p>
      ) : null}
    </div>
  );
}

function Countdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const diff = target - now;
  if (diff <= 0) {
    return (
      <p style={{ fontSize: 20, fontWeight: 700, color: "#ffd9a0", margin: 0 }}>
        The new year is here!
      </p>
    );
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  const parts = [
    [days, "days"],
    [hours, "hrs"],
    [minutes, "min"],
    [seconds, "sec"],
  ] as const;
  return (
    <div>
      <p style={{ color: "#dbe2ff", margin: "0 0 12px" }}>
        Counting down to 1 January 2027
      </p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        {parts.map(([value, label]) => (
          <div
            key={label}
            style={{
              minWidth: 64,
              padding: "12px 8px",
              borderRadius: 16,
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          >
            <div style={{ fontSize: 26, fontWeight: 800 }}>{value}</div>
            <div style={{ fontSize: 12, color: "#dbe2ff" }}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NewYearWish({
  senderName,
  relation,
}: {
  senderName: string;
  relation: string;
}) {
  const message = MESSAGES[relation] ?? MESSAGES.Friend;
  const [cardOpen, setCardOpen] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);
  const [secretOpen, setSecretOpen] = useState(false);

  return (
    <main
      style={{
        minHeight: "100dvh",
        background:
          "linear-gradient(180deg, #0d1638 0%, #1b2a63 45%, #3a2a63 100%)",
        color: "#ffffff",
        padding: "48px 20px 72px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Snowfall />
      <div
        style={{
          maxWidth: 640,
          margin: "0 auto",
          position: "relative",
          zIndex: 3,
          display: "flex",
          flexDirection: "column",
          gap: 44,
          textAlign: "center",
        }}
      >
        <header>
          <p
            style={{
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              fontSize: 13,
              fontWeight: 700,
              color: "#ffd9a0",
              margin: "0 0 12px",
            }}
          >
            A New Year surprise for you
          </p>
          <h1
            style={{
              fontSize: "clamp(2rem, 7vw, 3.2rem)",
              lineHeight: 1.15,
              margin: "0 0 10px",
            }}
          >
            {senderName} sent you something
          </h1>
          <p style={{ color: "#dbe2ff", fontSize: 17, margin: 0 }}>
            Scroll slowly. Tap everything. It was made with love.
          </p>
        </header>

        <Snowman />

        <section>
          {!cardOpen ? (
            <button
              type="button"
              onClick={() => setCardOpen(true)}
              style={{
                width: "100%",
                maxWidth: 440,
                margin: "0 auto",
                display: "block",
                padding: "44px 24px",
                borderRadius: 24,
                border: "2px dashed rgba(255,217,160,0.7)",
                background: "linear-gradient(145deg, #fff7ea, #ffe3ec)",
                color: "#7a2447",
                cursor: "pointer",
                boxShadow: "0 24px 50px rgba(0,0,0,0.35)",
              }}
            >
              <span style={{ fontSize: 44, display: "block" }} aria-hidden="true">
                💌
              </span>
              <span style={{ fontSize: 20, fontWeight: 700, display: "block", marginTop: 10 }}>
                A sealed card for you
              </span>
              <span style={{ display: "block", marginTop: 6, color: "#9a4a6b" }}>
                Tap to open
              </span>
            </button>
          ) : (
            <article
              style={{
                maxWidth: 520,
                margin: "0 auto",
                padding: "34px 28px",
                borderRadius: 24,
                background: "linear-gradient(160deg, #fffdf7, #fff0f4)",
                color: "#3a2432",
                boxShadow: "0 24px 50px rgba(0,0,0,0.35)",
                textAlign: "left",
              }}
            >
              <h2 style={{ margin: "0 0 14px", fontSize: 26, color: "#7a2447" }}>
                {message.title}
              </h2>
              <p style={{ lineHeight: 1.75, fontSize: 17, margin: "0 0 18px" }}>
                {message.body}
              </p>
              <p style={{ margin: 0, fontWeight: 700, color: "#7a2447" }}>
                With love, {senderName}
              </p>
            </article>
          )}
        </section>

        <section>
          <h2 style={{ fontSize: 24, margin: "0 0 6px" }}>Pop the balloons</h2>
          <p style={{ color: "#dbe2ff", margin: "0 0 18px" }}>
            Six wishes for your new year are hiding inside.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 14,
              maxWidth: 420,
              margin: "0 auto",
            }}
          >
            {BALLOON_WISHES.map((wish, index) =>
              popped.includes(index) ? (
                <div
                  key={wish}
                  style={{
                    minHeight: 104,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 20,
                    background: "rgba(255,255,255,0.14)",
                    border: "1px solid rgba(255,255,255,0.3)",
                    fontWeight: 800,
                    color: "#ffd9a0",
                    padding: 8,
                  }}
                >
                  {wish}
                </div>
              ) : (
                <button
                  key={wish}
                  type="button"
                  aria-label={`Pop balloon ${index + 1}`}
                  onClick={() => setPopped((value) => [...value, index])}
                  style={{
                    minHeight: 104,
                    border: "none",
                    cursor: "pointer",
                    borderRadius: "50% 50% 50% 50% / 58% 58% 42% 42%",
                    background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.75), ${BALLOON_COLORS[index]} 55%)`,
                    boxShadow: "0 14px 28px rgba(0,0,0,0.3)",
                  }}
                />
              )
            )}
          </div>
          {popped.length === BALLOON_WISHES.length ? (
            <p style={{ color: "#ffd9a0", fontWeight: 700, margin: "16px 0 0" }}>
              All six wishes are yours this year.
            </p>
          ) : null}
        </section>

        <section>
          <h2 style={{ fontSize: 24, margin: "0 0 14px" }}>One last secret</h2>
          <button
            type="button"
            onClick={() => setSecretOpen(true)}
            style={{
              width: "100%",
              maxWidth: 440,
              padding: "30px 24px",
              borderRadius: 24,
              border: "none",
              cursor: secretOpen ? "default" : "pointer",
              background: secretOpen
                ? "linear-gradient(145deg, #fff7ea, #ffe3ec)"
                : "linear-gradient(145deg, #c9a227, #e8c766)",
              color: secretOpen ? "#7a2447" : "#5c4300",
              fontSize: 18,
              fontWeight: 700,
              boxShadow: "0 18px 40px rgba(0,0,0,0.3)",
            }}
          >
            {secretOpen ? message.secret : "Scratch here — tap to reveal"}
          </button>
        </section>

        <Fireworks />
        <Countdown />

        <section>
          <h2
            style={{
              fontSize: "clamp(2rem, 8vw, 3.4rem)",
              margin: "0 0 10px",
              lineHeight: 1.15,
            }}
          >
            Happy New Year!
          </h2>
          <p style={{ color: "#dbe2ff", fontSize: 17, margin: "0 0 28px" }}>
            With love, from {senderName}
          </p>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              maxWidth: 420,
              margin: "0 auto",
            }}
          >
            <Link
              href="/new-year"
              style={{
                padding: "16px 22px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #e75480, #b83a6e)",
                color: "#fff",
                fontWeight: 800,
                fontSize: 17,
                textDecoration: "none",
                boxShadow: "0 14px 30px rgba(184,58,110,0.4)",
              }}
            >
              Send your own free surprise
            </Link>
            <Link
              href="/studio"
              style={{
                padding: "13px 22px",
                borderRadius: 999,
                border: "1.5px solid rgba(255,255,255,0.55)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: 15,
                textDecoration: "none",
              }}
            >
              Make a birthday film with your photos
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
