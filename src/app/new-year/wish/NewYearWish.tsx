"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

const MESSAGES: Record<string, { title: string; body: string; secret: string }> = {
  Girlfriend: {
    title: "For the girl who made my year",
    body: "This year had a thousand ordinary days, and you made every one of them feel like something. Next year, I just want more of us — more laughter, more late-night talks, more reasons to smile at my phone. Happy New Year, my love. If I get one wish this year, it is simple: your hand in mine, in every season.",
    secret: "Secret: you are still my favourite notification.",
  },
  Boyfriend: {
    title: "For the boy who made my year",
    body: "Somewhere between all the ordinary days, you became my favourite part of every single one. Next year I want more us — more laughter, more plans, more you. Happy New Year, my love. Whatever this year brings, I want to face it standing right beside you.",
    secret: "Secret: your smile is still my favourite view.",
  },
  Wife: {
    title: "For my favourite person, always",
    body: "Another year of us — of small kindnesses, shared chai, and choosing each other every day. Thank you for making a home out of my life. Here is to the next chapter, together. Happy New Year. You are not just my partner, you are my peace. Thank you for loving me on my hardest days too.",
    secret: "Secret: I would choose you again, every time.",
  },
  Husband: {
    title: "For my favourite person, always",
    body: "Another year of us — of quiet support, shared laughter, and choosing each other every day. Thank you for everything you carry without saying a word. Here is to our next chapter. Happy New Year. You are not just my partner, you are my safest place. Thank you for standing by me on my hardest days too.",
    secret: "Secret: home is wherever you are.",
  },
  "Best Friend": {
    title: "For my partner in every crime",
    body: "We survived another year of bad decisions and great stories. Thank you for always picking up the phone, always showing up, always knowing. Next year: same us, bigger plans. Happy New Year! Life can change cities, jobs and plans — just promise me we stay us.",
    secret: "Secret: you know too much. We are friends for life now.",
  },
  Mother: {
    title: "For the heart of our home",
    body: "Everything good in my life started with you. Thank you for your prayers, your food, your patience and your endless love. This year, I wish you health, rest and every happiness you gave us. Happy New Year, Maa. I may not say it every day, but every good thing in me carries your name.",
    secret: "Secret: your blessings are my superpower.",
  },
  Father: {
    title: "For the strongest person I know",
    body: "You never said much, but you did everything. Thank you for every sacrifice I noticed, and the many I probably did not. This year I wish you health, peace and pride in how far we have come. Happy New Year, Papa. I am who I am because you quietly carried so much for us. I see it now, and I am grateful.",
    secret: "Secret: I still want to make you proud, every day.",
  },
  Sister: {
    title: "For my first friend",
    body: "From fighting over the remote to sharing every secret — you have been there through all of it. This year, may you get everything you quietly wished for. Happy New Year! No matter where life takes us, you will always be my home team.",
    secret: "Secret: you are stuck with me forever. Sorry, not sorry.",
  },
  Brother: {
    title: "For my lifelong teammate",
    body: "We have fought, laughed and covered for each other through everything. This year, may your hard work pay off bigger than you imagine. Happy New Year, bhai. Whatever comes this year, you will never face it alone. I have your back, always.",
    secret: "Secret: I would still share my last bite with you. Maybe.",
  },
  Friend: {
    title: "For a truly good friend",
    body: "Good friends make ordinary years feel special, and you did exactly that. Thank you for the laughs and the support. Here is to more of both this year. Happy New Year! Thank you for being the kind of person who makes life lighter just by being in it.",
    secret: "Secret: this year, we are actually meeting. No excuses.",
  },
  Family: {
    title: "For my whole world",
    body: "Home is not a place, it is all of you. Thank you for a year of love, food, noise and warmth. May this year bring our family health, happiness and many more reasons to gather. Happy New Year! Wherever I go in life, my heart always comes back home to you.",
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
    "Tap me, I have a wish for you!",
    "Hehe, that tickles!",
    "Someone thought of you today...",
    "Okay, now I am dancing with joy!",
    "May your year be as warm as this hug!",
  ];
  return (
    <div style={{ textAlign: "center" }}>
      <button
        type="button"
        aria-label="Tap the snowman"
        onClick={() => {
          setTaps((value) => value + 1);
          setDancing(true);
          window.setTimeout(() => setDancing(false), 1100);
        }}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/new-year/snowman.webp"
          alt="A cute snowman in an orange cap holding a Happy New Year board"
          width={480}
          height={786}
          style={{
            width: "min(52vw, 210px)",
            height: "auto",
            display: "block",
            margin: "0 auto",
            filter: "drop-shadow(0 18px 34px rgba(255,166,88,0.35))",
            animation: dancing
              ? "ny-snowman-dance 1.1s ease-in-out"
              : "ny-snowman-sway 4.5s ease-in-out infinite",
            transformOrigin: "50% 92%",
          }}
        />
      </button>
      <p
        style={{
          margin: "8px 0 0",
          color: "#ffd9a0",
          fontFamily: "var(--ny-hand), cursive",
          fontSize: 26,
          fontWeight: 700,
          textShadow: "0 2px 14px rgba(255,180,90,0.45)",
        }}
      >
        {lines[Math.min(taps, lines.length - 1)]}
      </p>
      <style>{`
        @keyframes ny-snowman-sway {
          0%, 100% { transform: rotate(-1.6deg); }
          50% { transform: rotate(1.6deg) translateY(-4px); }
        }
        @keyframes ny-snowman-dance {
          0%, 100% { transform: rotate(0deg) translateY(0); }
          20% { transform: rotate(-7deg) translateY(-12px); }
          40% { transform: rotate(7deg) translateY(0); }
          60% { transform: rotate(-6deg) translateY(-10px); }
          80% { transform: rotate(5deg) translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          img[src="/new-year/snowman.webp"] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

function Fireworks() {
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

function Balloon({
  color,
  wish,
  index,
  popped,
  onPop,
}: {
  color: string;
  wish: string;
  index: number;
  popped: boolean;
  onPop: () => void;
}) {
  if (popped) {
    return (
      <div
        style={{
          minHeight: 150,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 20,
          background: "rgba(255,255,255,0.14)",
          border: "1px solid rgba(255,217,160,0.45)",
          padding: 8,
          boxShadow: "0 0 26px rgba(255,190,100,0.25) inset",
        }}
      >
        <span aria-hidden="true" style={{ fontSize: 20 }}>✨</span>
        <span
          style={{
            fontFamily: "var(--ny-script), cursive",
            fontSize: 30,
            fontWeight: 700,
            color: "#ffd9a0",
            lineHeight: 1.1,
          }}
        >
          {wish}
        </span>
      </div>
    );
  }
  const uid = `ny-balloon-${index}`;
  return (
    <button
      type="button"
      aria-label={`Pop balloon ${index + 1}`}
      onClick={onPop}
      style={{
        minHeight: 150,
        border: "none",
        background: "none",
        cursor: "pointer",
        padding: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <svg
        width="92"
        height="150"
        viewBox="0 0 92 150"
        role="img"
        aria-label="Balloon"
        style={{
          animation: `ny-balloon-sway ${3.4 + index * 0.35}s ease-in-out ${index * 0.3}s infinite`,
          transformOrigin: "50% 96%",
          filter: "drop-shadow(0 14px 20px rgba(0,0,0,0.35))",
        }}
      >
        <defs>
          <radialGradient id={uid} cx="34%" cy="26%" r="78%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="28%" stopColor={color} stopOpacity="0.75" />
            <stop offset="72%" stopColor={color} />
            <stop offset="100%" stopColor={color} />
          </radialGradient>
        </defs>
        {/* wavy thread */}
        <path
          d="M46 104 C 38 116, 54 124, 46 136 C 41 143, 48 147, 46 150"
          fill="none"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* knot */}
        <polygon points="40,100 52,100 46,108" fill={color} />
        {/* balloon body */}
        <ellipse cx="46" cy="52" rx="38" ry="50" fill={`url(#${uid})`} />
        {/* shine */}
        <ellipse cx="31" cy="30" rx="10" ry="17" fill="#ffffff" opacity="0.55" transform="rotate(-18 31 30)" />
        <circle cx="60" cy="74" r="4" fill="#ffffff" opacity="0.28" />
      </svg>
      <style>{`
        @keyframes ny-balloon-sway {
          0%, 100% { transform: rotate(-3deg) translateY(0); }
          50% { transform: rotate(3deg) translateY(-6px); }
        }
        @media (prefers-reduced-motion: reduce) {
          svg[aria-label="Balloon"] { animation: none !important; }
        }
      `}</style>
    </button>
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
          "radial-gradient(ellipse 90% 42% at 50% 0%, rgba(255,170,110,0.22), transparent 65%), linear-gradient(180deg, #0d1638 0%, #1b2a63 45%, #3a2a63 100%)",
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
              fontFamily: "var(--ny-script), cursive",
              fontSize: "clamp(2.6rem, 9vw, 4.2rem)",
              fontWeight: 700,
              lineHeight: 1.15,
              margin: "0 0 10px",
              textShadow: "0 4px 30px rgba(255,170,110,0.4)",
            }}
          >
            {senderName} sent you something
          </h1>
          <p
            style={{
              color: "#ffe3c2",
              fontFamily: "var(--ny-hand), cursive",
              fontSize: 26,
              margin: 0,
            }}
          >
            Scroll slowly, tap everything — every little thing here is for you.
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
                boxShadow: "0 24px 60px rgba(0,0,0,0.35), 0 0 44px rgba(255,190,120,0.35)",
                textAlign: "left",
              }}
            >
              <h2 style={{ margin: "0 0 10px", fontFamily: "var(--ny-script), cursive", fontSize: 38, fontWeight: 700, color: "#7a2447", lineHeight: 1.15 }}>
                {message.title}
              </h2>
              <p style={{ fontFamily: "var(--ny-hand), cursive", lineHeight: 1.45, fontSize: 26, margin: "0 0 18px" }}>
                {message.body}
              </p>
              <p style={{ margin: 0, fontFamily: "var(--ny-hand), cursive", fontSize: 28, fontWeight: 700, color: "#7a2447" }}>
                With love, {senderName}
              </p>
            </article>
          )}
        </section>

        <section>
          <h2 style={{ fontFamily: "var(--ny-script), cursive", fontSize: 38, fontWeight: 700, margin: "0 0 6px" }}>Pop the balloons</h2>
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
            {BALLOON_WISHES.map((wish, index) => (
              <Balloon
                key={wish}
                wish={wish}
                color={BALLOON_COLORS[index]}
                index={index}
                popped={popped.includes(index)}
                onPop={() => setPopped((value) => [...value, index])}
              />
            ))}
          </div>
          {popped.length === BALLOON_WISHES.length ? (
            <p style={{ color: "#ffd9a0", fontWeight: 700, margin: "16px 0 0" }}>
              All six wishes are yours this year.
            </p>
          ) : null}
        </section>

        <section>
          <h2 style={{ fontFamily: "var(--ny-script), cursive", fontSize: 38, fontWeight: 700, margin: "0 0 14px" }}>One last secret</h2>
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
              fontFamily: secretOpen ? "var(--ny-hand), cursive" : undefined,
              fontSize: secretOpen ? 27 : 18,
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
              fontFamily: "var(--ny-script), cursive",
              fontSize: "clamp(3rem, 11vw, 4.8rem)",
              fontWeight: 700,
              margin: "0 0 8px",
              lineHeight: 1.15,
              color: "#ffe9c9",
              textShadow: "0 4px 36px rgba(255,180,90,0.55)",
            }}
          >
            Happy New Year!
          </h2>
          <p
            style={{
              color: "#ffe3c2",
              fontFamily: "var(--ny-hand), cursive",
              fontSize: 27,
              lineHeight: 1.4,
              margin: "0 auto 10px",
              maxWidth: 480,
            }}
          >
            May this year hold you gently, surprise you kindly, and bring
            you every little happiness you quietly wished for.
          </p>
          <p
            style={{
              color: "#ffffff",
              fontFamily: "var(--ny-hand), cursive",
              fontSize: 28,
              fontWeight: 700,
              margin: "0 0 28px",
            }}
          >
            With all my love, {senderName}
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
