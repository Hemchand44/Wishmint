"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { MobilePreviewFrame } from "@/components/studio/MobilePreviewFrame";
import { EnvelopeReveal } from "@/components/film/EnvelopeReveal";
import { PolaroidPhoto } from "@/components/film/PolaroidPhoto";
import { TypewriterLetter } from "@/components/film/TypewriterLetter";
import { giftAarav } from "@/lib/mock/gift-aarav";
import en from "@/lib/messages/en.json";

// ── Moment definitions ────────────────────────────────────────────────
export type MomentId = "envelope" | "polaroid" | "letter" | "finale";

const MOMENTS: { id: MomentId; copy: string }[] = [
  {
    id: "envelope",
    copy: "An envelope sealed just for them. It opens when they're ready.",
  },
  {
    id: "polaroid",
    copy: "Photos develop slowly, like memories surfacing from the past.",
  },
  {
    id: "letter",
    copy: "Every word types itself — the way you would have written it by hand.",
  },
  {
    id: "finale",
    copy: "And then, their name. Quiet. Warm. The whole film just for them.",
  },
];

// ── Phone screen contents per moment ─────────────────────────────────
function PhoneScreen({
  moment,
  onEnvelopeOpen,
  envelopeKey,
  prefersReduced,
}: {
  moment: MomentId;
  onEnvelopeOpen: () => void;
  envelopeKey: number;
  prefersReduced: boolean;
}) {
  const photo = giftAarav.photos[0];

  const fadeStyle = (active: boolean): React.CSSProperties => ({
    position: "absolute",
    inset: 0,
    opacity: active ? 1 : 0,
    transition: prefersReduced
      ? "opacity 0.01ms"
      : "opacity 500ms var(--ease-cinematic)",
    pointerEvents: active ? "auto" : "none",
    zIndex: active ? 1 : 0,
    background: "var(--color-bg)",
    overflowY: "auto",
    overflowX: "hidden",
    // The EnvelopeReveal uses min-h-dvh — inside the phone screen
    // we set display:flex so it fills the 812px container
    display: "flex",
    flexDirection: "column",
  });

  return (
    <div style={{ position: "relative", height: "100%", background: "var(--color-bg)" }}>
      {/* Moment 0: Envelope */}
      <div style={fadeStyle(moment === "envelope")}>
        {/* Scale the full-screen envelope down to phone size */}
        <div
          key={envelopeKey}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            // Pointer events forwarded so tap-to-open works
          }}
        >
          <EnvelopeReveal
            recipientName={giftAarav.recipientName}
            onOpen={onEnvelopeOpen}
          />
        </div>
      </div>

      {/* Moment 1: Polaroid */}
      <div style={fadeStyle(moment === "polaroid")}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-8) var(--space-4)",
            background: "var(--color-bg)",
          }}
          data-theme="playful-polaroid"
        >
          {moment === "polaroid" && (
            <PolaroidPhoto
              key={`polaroid-${moment}`}
              src={photo.src}
              caption={photo.caption}
              tilt={photo.tiltSeed}
              developed={prefersReduced}
              hasTapeStrips={true}
              alt={photo.caption}
            />
          )}
        </div>
      </div>

      {/* Moment 2: Letter */}
      <div
        style={{
          ...fadeStyle(moment === "letter"),
          background: "var(--color-bg)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {moment === "letter" && (
          <div
            style={{
              width: "100%",
              padding: "var(--space-6)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flex: 1,
            }}
            data-theme="playful-polaroid"
          >
            <TypewriterLetter
              key={`letter-${moment}`}
              text={giftAarav.letter}
              lang={giftAarav.lang}
              speed={prefersReduced ? 0 : 28}
            />
          </div>
        )}
      </div>

      {/* Moment 3: Finale — golden glow, no confetti */}
      <div
        style={{
          ...fadeStyle(moment === "finale"),
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        <FinaleScreen visible={moment === "finale"} prefersReduced={prefersReduced} />
      </div>
    </div>
  );
}

// ── Finale: name + golden glow, no confetti ───────────────────────────
function FinaleScreen({
  visible,
  prefersReduced,
}: {
  visible: boolean;
  prefersReduced: boolean;
}) {
  const [nameIn, setNameIn] = useState(false);
  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (!visible) {
      setNameIn(false);
    }
  }

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(
      () => setNameIn(true),
      prefersReduced ? 0 : 300
    );
    return () => clearTimeout(t);
  }, [visible, prefersReduced]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-bg)",
      }}
    >
      {/* Golden glow — always renders, intensity tied to visibility */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "320px",
          height: "320px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(184,137,79,0.28) 0%, rgba(184,137,79,0.06) 55%, transparent 75%)",
          filter: "blur(32px)",
          opacity: visible ? 1 : 0,
          transition: prefersReduced
            ? "opacity 0.01ms"
            : "opacity 1200ms var(--ease-cinematic)",
          pointerEvents: "none",
          zIndex: 0,
          animation:
            visible && !prefersReduced
              ? "glowPulse 3s var(--ease-default) infinite"
              : "none",
        }}
      />

      {/* Name */}
      <p
        style={{
          position: "relative",
          zIndex: 1,
          fontFamily: "var(--font-heading)",
          fontSize: "clamp(1.75rem, 7vw, 2.25rem)",
          fontWeight: 500,
          color: "var(--color-ink-strong)",
          textAlign: "center",
          lineHeight: 1.2,
          padding: "0 var(--space-6)",
          opacity: nameIn ? 1 : 0,
          transform: nameIn ? "translateY(0)" : "translateY(12px)",
          transition: prefersReduced
            ? "opacity 0.01ms, transform 0.01ms"
            : "opacity 800ms var(--ease-cinematic), transform 800ms var(--ease-cinematic)",
          margin: 0,
        }}
      >
        {giftAarav.finaleMessage}
      </p>

      <style>{`
        @keyframes glowPulse {
          0%, 100% { opacity: 0.85; transform: translate(-50%, -50%) scale(1); }
          50%       { opacity: 1;   transform: translate(-50%, -50%) scale(1.06); }
        }
      `}</style>
    </div>
  );
}

// ── Main DemoSectionInner ─────────────────────────────────────────────
interface DemoSectionInnerProps {
  prefersReduced: boolean;
}

export function DemoSectionInner({ prefersReduced }: DemoSectionInnerProps) {
  const [moment, setMoment] = useState<MomentId>("envelope");
  const [envelopeKey, setEnvelopeKey] = useState(0);
  const momentIndex = MOMENTS.findIndex((m) => m.id === moment);

  // ── Desktop sticky scroll ─────────────────────────────────────────
  const sectionRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const isDesktop =
    typeof window !== "undefined" && window.innerWidth >= 1024;

  useEffect(() => {
    if (prefersReduced || !isDesktop) return;

    const section = sectionRef.current;
    if (!section) return;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const sectionH = section.offsetHeight;
      // progress 0→1 over the scrollable portion
      const scrolled = -rect.top;
      const scrollable = sectionH - window.innerHeight;
      if (scrollable <= 0) return;
      const pct = Math.max(0, Math.min(1, scrolled / scrollable));
      // Map 0-1 to 4 moments
      const idx = Math.min(
        MOMENTS.length - 1,
        Math.floor(pct * MOMENTS.length)
      );
      setMoment(MOMENTS[idx].id);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [prefersReduced, isDesktop]);

  // ── Swipe on mobile ───────────────────────────────────────────────
  const touchStartX = useRef<number | null>(null);
  const SWIPE_THRESHOLD = 45;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(dx) < SWIPE_THRESHOLD) return;
    if (dx > 0) goNext();
    else goPrev();
    touchStartX.current = null;
  };

  const scrollToMoment = useCallback((idx: number) => {
    if (typeof window === "undefined" || window.innerWidth < 1024) return;
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const scrollTop = window.scrollY || window.pageYOffset;
    const sectionTop = scrollTop + rect.top;
    const scrollable = section.offsetHeight - window.innerHeight;
    if (scrollable > 0) {
      const targetScroll = sectionTop + ((idx + 0.1) / MOMENTS.length) * scrollable;
      window.scrollTo({
        top: targetScroll,
        behavior: prefersReduced ? "instant" : "smooth",
      });
    }
  }, [prefersReduced]);

  const goNext = () => {
    const nextIdx = Math.min(MOMENTS.length - 1, momentIndex + 1);
    setMoment(MOMENTS[nextIdx].id);
    scrollToMoment(nextIdx);
  };

  const goPrev = () => {
    const prevIdx = Math.max(0, momentIndex - 1);
    setMoment(MOMENTS[prevIdx].id);
    scrollToMoment(prevIdx);
  };

  // ── Envelope tap opens → advance to polaroid after 700ms ─────────
  const handleEnvelopeOpen = useCallback(() => {
    setTimeout(() => {
      setMoment("polaroid");
      scrollToMoment(1);
    }, 700);
  }, [scrollToMoment]);

  // ── Replay ───────────────────────────────────────────────────────
  const handleReplay = () => {
    setMoment("envelope");
    setEnvelopeKey((k) => k + 1);
    scrollToMoment(0);
  };

  const currentCopy = MOMENTS[momentIndex]?.copy ?? "";

  // ── Dot indicators ────────────────────────────────────────────────
  const DotNav = (
    <div
      role="tablist"
      aria-label="Demo moments"
      style={{
        display: "flex",
        gap: "var(--space-2)",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {MOMENTS.map((m, i) => (
        <button
          key={m.id}
          role="tab"
          aria-selected={i === momentIndex}
          aria-label={`Go to moment: ${m.id}`}
          onClick={() => {
            setMoment(m.id);
            scrollToMoment(i);
          }}
          style={{
            width: i === momentIndex ? "24px" : "6px",
            height: "6px",
            borderRadius: "3px",
            border: "none",
            padding: 0,
            cursor: "pointer",
            background:
              i === momentIndex
                ? "var(--color-accent-strong)"
                : "color-mix(in srgb, var(--color-accent) 28%, transparent)",
            transition: prefersReduced
              ? "all 0.01ms"
              : "all 350ms var(--ease-cinematic)",
          }}
        />
      ))}
    </div>
  );

  // ── Action buttons: Back & Next / Watch again ─────────────────────
  const ActionControls = (
    <div
      style={{
        display: "flex",
        gap: "var(--space-3)",
        alignItems: "center",
      }}
    >
      <button
        onClick={goPrev}
        disabled={momentIndex === 0}
        aria-label="Previous moment"
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-sm)",
          fontWeight: 500,
          color: "var(--color-text-dark)",
          opacity: momentIndex === 0 ? 0.35 : 1,
          background: "var(--color-surface)",
          border: "1px solid var(--color-line)",
          borderRadius: "var(--radius-xl)",
          padding: "10px 20px",
          minHeight: "44px",
          cursor: momentIndex === 0 ? "default" : "pointer",
          transition: "opacity 200ms var(--ease-default), border-color 200ms var(--ease-default)",
        }}
      >
        Back
      </button>

      {momentIndex === MOMENTS.length - 1 ? (
        <button
          onClick={handleReplay}
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            fontWeight: 500,
            color: "var(--color-cta-text)",
            background: "var(--color-cta-bg)",
            border: "none",
            borderRadius: "var(--radius-xl)",
            padding: "10px 24px",
            minHeight: "44px",
            cursor: "pointer",
            transition: "background 150ms var(--ease-default)",
          }}
        >
          {en.landing.demo.replayLabel}
        </button>
      ) : (
        <button
          onClick={goNext}
          aria-label="Next moment"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            fontWeight: 500,
            color: "var(--color-cta-text)",
            background: "var(--color-cta-bg)",
            border: "none",
            borderRadius: "var(--radius-xl)",
            padding: "10px 24px",
            minHeight: "44px",
            cursor: "pointer",
            transition: "background 150ms var(--ease-default)",
          }}
        >
          Next
        </button>
      )}
    </div>
  );

  return (
    <section
      aria-label="Interactive demo"
      style={{ background: "transparent" }}
    >
      {/* Section overline + title */}
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "var(--space-24) var(--space-6) var(--space-16)",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--color-accent-strong)",
            fontWeight: 600,
            marginBottom: "var(--space-4)",
            margin: 0,
          }}
        >
          {en.landing.demo.overline}
        </p>
        <h2
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "var(--type-display-lg)",
            fontWeight: 500,
            color: "var(--color-ink-strong)",
            lineHeight: 1.15,
            textWrap: "balance",
            margin: "var(--space-4) 0 0",
            maxWidth: "480px",
          }}
        >
          Watch it unfold.
        </h2>
      </div>

      {/* Scoped responsive visibility rules */}
      <style>{`
        .demo-desktop-view {
          display: none;
        }
        .demo-mobile-view {
          display: flex;
        }
        @media (min-width: 1024px) {
          .demo-desktop-view {
            display: block !important;
          }
          .demo-mobile-view {
            display: none !important;
          }
        }
      `}</style>

      {/* ── DESKTOP layout: sticky scroll ──────────────────────── */}
      <div
        ref={sectionRef}
        className="demo-desktop-view"
        style={{
          // 4 moments × viewport height = total scroll distance
          height: prefersReduced ? "auto" : `${MOMENTS.length * 100}vh`,
          position: "relative",
        }}
      >
        {/* Sticky container */}
        <div
          ref={stickyRef}
          style={{
            position: prefersReduced ? "relative" : "sticky",
            top: 0,
            height: prefersReduced ? "auto" : "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "var(--space-16)",
            padding: "var(--space-16) var(--space-8)",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {/* Left: copy + dots + action controls */}
          <div
            style={{
              flex: "0 0 400px",
              maxWidth: "440px",
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-6)",
            }}
          >
            {/* Step indicator */}
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "var(--color-accent-strong)",
                fontWeight: 600,
                opacity: 0.85,
                margin: 0,
              }}
            >
              {String(momentIndex + 1).padStart(2, "0")} / {String(MOMENTS.length).padStart(2, "0")}
            </p>

            {/* Moment copy — grid stacked so height automatically matches the text */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gridTemplateRows: "1fr",
              }}
            >
              {MOMENTS.map((m) => (
                <p
                  key={m.id}
                  style={{
                    gridArea: "1 / 1 / 2 / 2",
                    fontFamily: "var(--font-heading)",
                    fontSize: "var(--type-display-md)",
                    fontWeight: 450,
                    lineHeight: 1.35,
                    color: "var(--color-ink-strong)",
                    opacity: m.id === moment ? 1 : 0,
                    transform:
                      m.id === moment ? "translateY(0)" : "translateY(10px)",
                    transition: prefersReduced
                      ? "all 0.01ms"
                      : "opacity 500ms var(--ease-cinematic), transform 500ms var(--ease-cinematic)",
                    margin: 0,
                    pointerEvents: m.id === moment ? "auto" : "none",
                  }}
                >
                  {m.copy}
                </p>
              ))}
            </div>

            {/* Dot nav */}
            <div style={{ display: "flex", justifyContent: "flex-start", marginTop: "var(--space-2)" }}>
              {DotNav}
            </div>

            {/* Action buttons (Back & Next / Watch again) */}
            <div style={{ marginTop: "var(--space-2)" }}>
              {ActionControls}
            </div>
          </div>

          {/* Right: phone */}
          <div style={{ flex: "0 0 auto" }}>
            <ScaledPhone
              moment={moment}
              envelopeKey={envelopeKey}
              onEnvelopeOpen={handleEnvelopeOpen}
              prefersReduced={prefersReduced}
            />
          </div>
        </div>
      </div>

      {/* ── MOBILE layout: tap/swipe to advance ───────────────── */}
      <div
        className="demo-mobile-view"
        style={{
          padding: "0 var(--space-4) var(--space-16)",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--space-6)",
        }}
      >
        {/* Phone with swipe */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{ width: "100%", display: "flex", justifyContent: "center" }}
        >
          <ScaledPhone
            moment={moment}
            envelopeKey={envelopeKey}
            onEnvelopeOpen={handleEnvelopeOpen}
            prefersReduced={prefersReduced}
            mobile
          />
        </div>

        {/* Dots */}
        {DotNav}

        {/* Copy */}
        <p
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "1.25rem",
            lineHeight: 1.45,
            color: "var(--color-ink-strong)",
            textAlign: "center",
            maxWidth: "360px",
            margin: 0,
            minHeight: "72px",
            transition: prefersReduced
              ? "opacity 0.01ms"
              : "opacity 400ms var(--ease-default)",
          }}
        >
          {currentCopy}
        </p>

        {/* Back / Next controls */}
        {ActionControls}
      </div>
    </section>
  );
}

// ── ScaledPhone: wraps MobilePreviewFrame at a scaled size ───────────
function ScaledPhone({
  moment,
  envelopeKey,
  onEnvelopeOpen,
  prefersReduced,
  mobile = false,
}: {
  moment: MomentId;
  envelopeKey: number;
  onEnvelopeOpen: () => void;
  prefersReduced: boolean;
  mobile?: boolean;
}) {
  // Phone is 375px wide, 812px screen height inside the shell
  // On desktop: render at 0.72 scale. On mobile: 0.78 scale but max by viewport.
  const PHONE_W = 375;
  const PHONE_SCREEN_H = 812;
  // Shell height = screen + notch (34+12) + home indicator (py-2 = 16 + bar 5) ≈ 880px
  const SHELL_H = PHONE_SCREEN_H + 67; // approximate

  const scale = mobile ? 0.78 : 0.72;

  return (
    <div
      aria-label="Birthday film demo"
      style={{
        // Outer container sized to the scaled dimensions
        width: `${PHONE_W * scale}px`,
        height: `${SHELL_H * scale}px`,
        position: "relative",
        // The inner wrapper scales the full phone down
        overflow: "visible",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: `${PHONE_W}px`,
          height: `${SHELL_H}px`,
          transformOrigin: "top left",
          transform: `scale(${scale})`,
        }}
      >
        <MobilePreviewFrame>
          <PhoneScreen
            moment={moment}
            onEnvelopeOpen={onEnvelopeOpen}
            envelopeKey={envelopeKey}
            prefersReduced={prefersReduced}
          />
        </MobilePreviewFrame>
      </div>
    </div>
  );
}
