"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { resolveDemoScenes } from "@/lib/config/story-demo";
import { SCENE_REGISTRY } from "./sceneRegistry";
import { StoryContext } from "./StoryContext";
import { StoryBackdrop } from "./StoryBackdrop";
import { SceneDock } from "./SceneDock";
import { MusicToggle } from "@/components/film/MusicToggle";
import { AmbientPetals } from "@/components/film/AmbientPetals";
import type { SceneDef, SceneId, AnyGift } from "./types";

interface StoryStageProps {
  gift: AnyGift;
  mode: "public" | "preview" | "demo";
  startAt?: SceneId;
  /** When true, suppresses the desktop 430px centred-card frame so the stage
   *  fills its parent container (used inside MobilePreviewFrame in the Studio). */
  embedded?: boolean;
  /**
   * When set, the stage jumps to this scene index whenever the value changes
   * and ignores its own navigation.
   */
  controlledIndex?: number;
  /**
   * When false, the SceneDock renders with pointer-events: none and tabIndex=-1
   * on its buttons. Defaults to true.
   */
  dockInteractive?: boolean;
  /**
   * Optional active flag (defaults to true). Used by demo mode to pause
   * timers/animations when the section is out of the viewport.
   */
  active?: boolean;
}

const STAGE_CSS = `
.story-scene-enter {
  animation: storySceneIn 400ms var(--ease-cinematic) both;
}
@keyframes storySceneIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .story-scene-enter { animation: none !important; }
}

/* When embedded inside MobilePreviewFrame, suppress the desktop centred-card wrapper
   and contain viewport-tall scenes within the preview stage height */
.story-stage-root[data-embedded="true"] ~ .story-page-wrap,
.story-page-wrap:has(.story-stage-root[data-embedded="true"]) {
  padding: 0 !important;
  height: 100% !important;
}
.story-stage-root[data-embedded="true"] .story-page-inner {
  width: 100% !important;
  height: 100% !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
.story-stage-root[data-embedded="true"] .story-scene-enter,
.story-stage-root[data-embedded="true"] .story-scene-enter > div {
  height: 100%;
}
.story-stage-root[data-embedded="true"] [class*="min-h-dvh"],
.story-stage-root[data-embedded="true"] [style*="min-height: 100dvh"],
.story-stage-root[data-embedded="true"] [style*="min-height:100dvh"],
.story-stage-root[data-embedded="true"] [style*="min-height: 100vh"],
.story-stage-root[data-embedded="true"] [style*="min-height:100vh"] {
  min-height: 100% !important;
}

/* Stage root containment: fixed-position descendants are contained */
.story-stage-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  contain: layout paint;
  isolation: isolate;
  transform: translateZ(0);
}

/* Legacy scene containment overrides */
.story-legacy {
  height: 100%;
  position: relative;
  overflow: hidden;
}

.story-legacy [class*="min-h-dvh"],
.story-legacy.min-h-dvh,
.story-legacy [style*="min-height: 100dvh"],
.story-legacy [style*="min-height:100dvh"],
.story-legacy [style*="min-height: 100vh"],
.story-legacy [style*="min-height:100vh"] {
  min-height: 100% !important;
}

.story-legacy .fixed,
.story-legacy [class*="fixed"],
.story-legacy [style*="position: fixed"],
.story-legacy [style*="position:fixed"] {
  position: absolute !important;
}
`;

export function StoryStage({
  gift,
  mode,
  startAt,
  embedded = false,
  controlledIndex,
  dockInteractive = true,
  active = true,
}: StoryStageProps) {
  const reducedMotion = useReducedMotion();
  const isDemo = mode === "demo";
  const isControlled = controlledIndex !== undefined;

  const scenes = useMemo(() => {
    if (isDemo) {
      const demoIds = resolveDemoScenes(SCENE_REGISTRY, gift);
      const byId = new Map(SCENE_REGISTRY.map((s) => [s.id, s]));
      return demoIds
        .map((id) => byId.get(id))
        .filter((s): s is SceneDef => Boolean(s));
    }
    return SCENE_REGISTRY.filter((s) => s.isAvailable(gift));
  }, [gift, isDemo]);

  const startIndex = useMemo(() => {
    if (!startAt) return 0;
    const i = scenes.findIndex((s) => s.id === startAt);
    return i >= 0 ? i : 0;
  }, [scenes, startAt]);

  const [index, setIndex] = useState(startIndex);
  const [highestIndex, setHighestIndex] = useState(startIndex);
  const [isDone, setIsDone] = useState(false);
  // sceneKey forces remount (and CSS animation replay) on scene change
  const [sceneKey, setSceneKey] = useState(0);

  const stageRootRef = useRef<HTMLDivElement>(null);
  const sceneContainerRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const dockWrapRef = useRef<HTMLDivElement>(null);

  const maxIdx = Math.max(0, scenes.length - 1);
  const safeIndex = isControlled
    ? Math.max(0, Math.min(maxIdx, controlledIndex))
    : Math.min(index, maxIdx);

  const goTo = useCallback(
    (i: number) => {
      if (isControlled) return;
      const clamped = Math.max(0, Math.min(scenes.length - 1, i));
      if (clamped === safeIndex) return;
      setIsDone(false);
      setIndex(clamped);
      setHighestIndex((h) => Math.max(h, clamped));
      setSceneKey((k) => k + 1);
    },
    [isControlled, safeIndex, scenes.length]
  );

  const goNext = useCallback(() => {
    goTo(safeIndex + 1);
  }, [safeIndex, goTo]);

  const goPrev = useCallback(() => {
    goTo(safeIndex - 1);
  }, [safeIndex, goTo]);

  const restart = useCallback(() => {
    goTo(0);
  }, [goTo]);

  const markDone = useCallback(() => {
    setIsDone(true);
  }, []);

  // When dockInteractive is false, keep dock buttons out of keyboard tab order
  useEffect(() => {
    const wrap = dockWrapRef.current;
    if (!wrap || dockInteractive) return;
    wrap.querySelectorAll<HTMLElement>("button, a").forEach((el) => {
      el.setAttribute("tabindex", "-1");
    });
  }, [dockInteractive, safeIndex, scenes.length]);

  // When embedded (e.g. Studio live preview), prevent form keystrokes outside the stage
  // from bubbling to window-level scene listeners (Enter/Space/Arrows).
  // Disabled in demo mode so demo never attaches document key listeners.
  useEffect(() => {
    if (!embedded || isDemo) return;
    const stopHostKeys = (e: KeyboardEvent) => {
      if (
        e.key !== " " &&
        e.key !== "Enter" &&
        e.key !== "ArrowLeft" &&
        e.key !== "ArrowRight"
      ) {
        return;
      }
      const root = stageRootRef.current;
      const target = e.target as Node | null;
      if (root && target && !root.contains(target)) {
        e.stopPropagation();
      }
    };
    document.addEventListener("keydown", stopHostKeys);
    return () => document.removeEventListener("keydown", stopHostKeys);
  }, [embedded, isDemo]);

  // Arrow key navigation (disabled in demo mode and when controlledIndex is set)
  useEffect(() => {
    if (isDemo || isControlled) return;
    const handler = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      ) {
        return;
      }
      if (embedded) {
        const root = stageRootRef.current;
        if (root && el && !root.contains(el)) return;
      }
      if (e.key === "ArrowRight") { e.preventDefault(); goNext(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goNext, goPrev, embedded, isDemo, isControlled]);

  // Move focus to scene container on change (standalone public/preview only — avoid stealing focus)
  useEffect(() => {
    if (!embedded && !isDemo) {
      sceneContainerRef.current?.focus();
    }
  }, [safeIndex, embedded, isDemo]);

  // Announce to screen readers (disabled in demo mode)
  useEffect(() => {
    if (isDemo) return;
    const el = liveRef.current;
    if (!el) return;
    const s = scenes[safeIndex];
    if (s) {
      el.textContent = `${s.displayName}, ${safeIndex + 1} of ${scenes.length}`;
    }
  }, [safeIndex, scenes, isDemo]);

  // Preload next scene chunk
  useEffect(() => {
    const next = scenes[safeIndex + 1];
    if (next) {
      // Touching Component triggers the dynamic() import
      void next.Component;
    }
  }, [safeIndex, scenes]);

  const contextValue = useMemo(
    () => ({ index: safeIndex, count: scenes.length, restart, goTo }),
    [safeIndex, scenes.length, restart, goTo]
  );

  const currentScene = scenes[safeIndex];
  if (!currentScene) return null;

  const CurrentComponent = currentScene.Component;
  const effectiveHighest = isControlled ? safeIndex : Math.min(highestIndex, maxIdx);
  const effectiveIsDone = isControlled ? false : isDone;
  const effectiveSceneKey = isControlled ? `controlled-${safeIndex}` : sceneKey;

  return (
    <StoryContext.Provider value={contextValue}>
      <div
        ref={stageRootRef}
        className="story-stage-root"
        data-embedded={embedded ? "true" : undefined}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          contain: "layout paint",
          isolation: "isolate",
          transform: "translateZ(0)",
        }}
      >
        <style>{STAGE_CSS}</style>

        {/* SR live region (omitted in demo mode) */}
        {!isDemo && (
          <div
            ref={liveRef}
            aria-live="polite"
            aria-atomic="true"
            style={{
              position: "absolute",
              width: "1px",
              height: "1px",
              overflow: "hidden",
              clip: "rect(0,0,0,0)",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Coloured backdrop */}
        <StoryBackdrop bg={currentScene.bg} reducedMotion={reducedMotion} />

        {/* Scene */}
        <div
          ref={sceneContainerRef}
          tabIndex={-1}
          style={{ position: "relative", zIndex: 1, width: "100%", height: "100%", outline: "none" }}
        >
          <div
            key={effectiveSceneKey}
            className={reducedMotion ? undefined : "story-scene-enter"}
            style={{ position: "relative", zIndex: 2, width: "100%", height: "100%" }}
          >
            <CurrentComponent
              gift={gift}
              active={active}
              next={goNext}
              prev={goPrev}
              markDone={markDone}
              reducedMotion={reducedMotion}
              mode={mode}
              demoAuto={isDemo}
            />
          </div>
        </div>

        {/* Soft petals + sparkles across the whole film (CSS only) */}
        {!isDemo && (
          <AmbientPetals active={active} reducedMotion={reducedMotion} />
        )}

        {/* Music toggle — mounted only after the envelope opens; hidden in demo */}
        {safeIndex > 0 && !isDemo && <MusicToggle placement="stage" />}

        {/* Bottom dock — pointer-events disabled when dockInteractive=false (demo) */}
        <div
          ref={dockWrapRef}
          style={
            dockInteractive
              ? undefined
              : { pointerEvents: "none", userSelect: "none" }
          }
        >
          <SceneDock
            scenes={scenes}
            currentIndex={safeIndex}
            highestIndex={effectiveHighest}
            isDone={effectiveIsDone}
            reducedMotion={reducedMotion}
            onPrev={goPrev}
            onNext={goNext}
          />
        </div>
      </div>
    </StoryContext.Provider>
  );
}

