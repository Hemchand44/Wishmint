"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MobilePreviewFrame } from "@/components/studio/MobilePreviewFrame";
import { StoryStage } from "@/components/film/story/StoryStage";
import { SCENE_REGISTRY } from "@/components/film/story/sceneRegistry";
import { giftAarav } from "@/lib/mock/gift-aarav";
import {
  DEMO_GIFT_OVERRIDES,
  DEMO_VH_PER_MOMENT,
  resolveDemoScenes,
} from "@/lib/config/story-demo";
import type { SceneId, AnyGift } from "@/components/film/story/types";
import en from "@/lib/messages/en.json";

// ── Moment copy: keyed on SceneId (all 7 film scenes) ────────────────────────
const MOMENT_COPY: Record<SceneId, { title: string; body: string }> = {
  envelope: {
    title: en.landing.storyDemo.envelope.title,
    body: en.landing.storyDemo.envelope.body,
  },
  letter: {
    title: en.landing.storyDemo.fallback_letter.title,
    body: en.landing.storyDemo.fallback_letter.body,
  },
  mints: {
    title: en.landing.storyDemo.mints.title,
    body: en.landing.storyDemo.mints.body,
  },
  moments: {
    title: en.landing.storyDemo.moments.title,
    body: en.landing.storyDemo.moments.body,
  },
  voice: {
    title: en.landing.storyDemo.fallback_voice.title,
    body: en.landing.storyDemo.fallback_voice.body,
  },
  candles: {
    title: en.landing.storyDemo.fallback_candles.title,
    body: en.landing.storyDemo.fallback_candles.body,
  },
  finale: {
    title: en.landing.storyDemo.finale.title,
    body: en.landing.storyDemo.finale.body,
  },
  // Activity scenes are not part of the landing demo scroll (DEMO_SCENES),
  // but the record must cover every SceneId.
  scratch: { title: "Scratch secret", body: "A hidden message, scratched open before the letter." },
  balloons: { title: "Balloon pop", body: "Tap balloons to reveal photos inside." },
  wheel: { title: "Promise wheel", body: "Spin the wheel and land on a promise." },
  reply: { title: "Reply", body: "They send an emoji, message or voice reply back." },
};

// ── Mock gift with demo overrides ─────────────────────────────────────────────
const DEMO_GIFT: AnyGift = { ...giftAarav, ...DEMO_GIFT_OVERRIDES } as AnyGift;

// ── Main component ────────────────────────────────────────────────────────────
interface StoryDemoInnerProps {
  prefersReduced: boolean;
}

export function StoryDemoInner({ prefersReduced }: StoryDemoInnerProps) {
  // Resolve all available scenes from the film (all 7 slots for giftAarav)
  const sceneIds = useMemo(() => resolveDemoScenes(SCENE_REGISTRY, DEMO_GIFT), []);
  const MOMENTS = sceneIds.length;

  // Current moment index (0-based)
  const [momentIndex, setMomentIndex] = useState(0);
  const [isInView, setIsInView] = useState(
    () => typeof IntersectionObserver === "undefined"
  );

  const rootSectionRef = useRef<HTMLElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  // ── Pause scene animations/timers when section scrolls out of view ─────────
  useEffect(() => {
    const el = rootSectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsInView(entries[0].isIntersecting);
        }
      },
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ── Desktop sticky scroll ──────────────────────────────────────────────────
  useEffect(() => {
    if (prefersReduced) return;

    const onScroll = () => {
      if (window.innerWidth < 1024) return;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const sectionH = section.offsetHeight;
      const scrolled = -rect.top;
      const scrollable = sectionH - window.innerHeight;
      if (scrollable <= 0) return;
      const pct = Math.max(0, Math.min(1, scrolled / scrollable));
      const idx = Math.min(MOMENTS - 1, Math.floor(pct * MOMENTS));
      setMomentIndex(idx);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [prefersReduced, MOMENTS]);

  // ── Swipe on mobile ────────────────────────────────────────────────────────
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

  const scrollToMoment = useCallback(
    (idx: number) => {
      if (typeof window === "undefined" || window.innerWidth < 1024) return;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const scrollTop = window.scrollY || window.pageYOffset;
      const sectionTop = scrollTop + rect.top;
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable > 0) {
        const targetScroll = sectionTop + ((idx + 0.1) / MOMENTS) * scrollable;
        window.scrollTo({
          top: targetScroll,
          behavior: prefersReduced ? "instant" : "smooth",
        });
      }
    },
    [prefersReduced, MOMENTS]
  );

  const goNext = () => {
    const nextIdx = Math.min(MOMENTS - 1, momentIndex + 1);
    setMomentIndex(nextIdx);
    scrollToMoment(nextIdx);
  };

  const goPrev = () => {
    const prevIdx = Math.max(0, momentIndex - 1);
    setMomentIndex(prevIdx);
    scrollToMoment(prevIdx);
  };

  const handleReplay = () => {
    setMomentIndex(0);
    scrollToMoment(0);
  };

  const currentSceneId = sceneIds[momentIndex];
  const currentCopy = currentSceneId
    ? (MOMENT_COPY[currentSceneId]?.body ?? "")
    : "";

  // ── Dot nav ────────────────────────────────────────────────────────────────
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
      {sceneIds.map((id, i) => (
        <button
          key={id}
          role="tab"
          aria-selected={i === momentIndex}
          aria-label={`Go to moment: ${id}`}
          onClick={() => {
            setMomentIndex(i);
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

  // ── Action controls ────────────────────────────────────────────────────────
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
          transition:
            "opacity 200ms var(--ease-default), border-color 200ms var(--ease-default)",
        }}
      >
        Back
      </button>

      {momentIndex === MOMENTS - 1 ? (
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
      ref={rootSectionRef}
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
          {en.landing.storyDemo.heading}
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

      {/* ── DESKTOP layout: sticky scroll ──────────────────────────── */}
      <div
        ref={sectionRef}
        className="demo-desktop-view"
        style={{
          // 8 moments × 75vh = 600vh total scroll distance
          height: prefersReduced ? "auto" : `${MOMENTS * DEMO_VH_PER_MOMENT}vh`,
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
              {String(momentIndex + 1).padStart(2, "0")} /{" "}
              {String(MOMENTS).padStart(2, "0")}
            </p>

            {/* Moment copy — grid stacked so height automatically matches text */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gridTemplateRows: "1fr",
              }}
            >
              {sceneIds.map((id, i) => (
                <p
                  key={id}
                  style={{
                    gridArea: "1 / 1 / 2 / 2",
                    fontFamily: "var(--font-heading)",
                    fontSize: "var(--type-display-md)",
                    fontWeight: 450,
                    lineHeight: 1.35,
                    color: "var(--color-ink-strong)",
                    opacity: i === momentIndex ? 1 : 0,
                    transform:
                      i === momentIndex ? "translateY(0)" : "translateY(10px)",
                    transition: prefersReduced
                      ? "all 0.01ms"
                      : "opacity 500ms var(--ease-cinematic), transform 500ms var(--ease-cinematic)",
                    margin: 0,
                    pointerEvents: i === momentIndex ? "auto" : "none",
                  }}
                >
                  {MOMENT_COPY[id]?.body ?? ""}
                </p>
              ))}
            </div>

            {/* Dot nav */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-start",
                marginTop: "var(--space-2)",
              }}
            >
              {DotNav}
            </div>

            {/* Action buttons */}
            <div style={{ marginTop: "var(--space-2)" }}>{ActionControls}</div>
          </div>

          {/* Right: phone with StoryStage */}
          <div style={{ flex: "0 0 auto" }}>
            <StoryPhone
              gift={DEMO_GIFT}
              momentIndex={momentIndex}
              inView={isInView}
            />
          </div>
        </div>
      </div>

      {/* ── MOBILE layout: tap/swipe to advance ───────────────────── */}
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
          <StoryPhone
            gift={DEMO_GIFT}
            momentIndex={momentIndex}
            inView={isInView}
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

// ── StoryPhone: wraps MobilePreviewFrame + StoryStage at scaled size ─────────
// Mirrors the ScaledPhone dimensions from DemoSectionInner.tsx:
//   PHONE_W = 375, PHONE_SCREEN_H = 812, SHELL_H ≈ 879
//   scale 0.72 desktop / 0.78 mobile
function StoryPhone({
  gift,
  momentIndex,
  inView,
  mobile = false,
}: {
  gift: AnyGift;
  momentIndex: number;
  inView: boolean;
  mobile?: boolean;
}) {
  const PHONE_W = 375;
  const PHONE_SCREEN_H = 812;
  const SHELL_H = PHONE_SCREEN_H + 67; // notch + home indicator

  const scale = mobile ? 0.78 : 0.72;

  return (
    <div
      aria-label="Birthday film demo"
      style={{
        width: `${PHONE_W * scale}px`,
        height: `${SHELL_H * scale}px`,
        position: "relative",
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
        {/*
         * aria-hidden + inert: the StoryStage is purely decorative here.
         * Screen readers should not enter it; keyboard focus must not land inside.
         * The surrounding section controls (Back/Next/dots) are the accessible UI.
         */}
        <div aria-hidden="true" inert>
          <MobilePreviewFrame width={PHONE_W} screenHeight={PHONE_SCREEN_H}>
            <div
              data-theme={gift.theme}
              style={{ width: "100%", height: "100%", position: "relative" }}
            >
              <StoryStage
                gift={gift}
                mode="demo"
                embedded
                controlledIndex={momentIndex}
                dockInteractive={false}
                active={inView}
              />
            </div>
          </MobilePreviewFrame>
        </div>
      </div>
    </div>
  );
}
