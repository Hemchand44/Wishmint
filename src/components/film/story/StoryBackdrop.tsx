"use client";

import { useEffect, useState } from "react";
import type { BgId } from "./types";

interface StoryBackdropProps {
  bg: BgId;
  reducedMotion: boolean;
}

const BG_VAR: Record<BgId, string> = {
  blush: "var(--story-bg-blush)",
  rose: "var(--story-bg-rose)",
  mint: "var(--story-bg-mint)",
  butter: "var(--story-bg-butter)",
  dusk: "var(--story-bg-dusk)",
};

/**
 * StoryBackdrop — two stacked layers that cross-fade when bg changes.
 * No refs, no setState-in-effects: state is derived from the bg prop during render.
 */
export function StoryBackdrop({ bg, reducedMotion }: StoryBackdropProps) {
  const [overrideBg, setOverrideBg] = useState<BgId | null>(null);

  // Allow active scene (e.g. CandlesScene) to additively transition its own backdrop
  useEffect(() => {
    const handleOverride = (e: Event) => {
      const customEvent = e as CustomEvent<BgId>;
      if (customEvent.detail) {
        setOverrideBg(customEvent.detail);
      }
    };
    window.addEventListener("wishmint:backdrop-change", handleOverride);
    return () => window.removeEventListener("wishmint:backdrop-change", handleOverride);
  }, []);

  // When scene prop changes, reset override
  const [lastPropBg, setLastPropBg] = useState(bg);
  if (bg !== lastPropBg) {
    setLastPropBg(bg);
    setOverrideBg(null);
  }

  const activeBg = overrideBg ?? bg;

  // Track the previous bg value and whether a cross-fade is in progress.
  const [prevBg, setPrevBg] = useState<BgId>(activeBg);
  const [outgoing, setOutgoing] = useState<BgId>(activeBg);
  const [transitioning, setTransitioning] = useState(false);

  if (activeBg !== prevBg) {
    setOutgoing(prevBg);
    setPrevBg(activeBg);
    setTransitioning(true);
  }

  const duration = reducedMotion ? 0 : 600;

  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden" }}
    >
      {/* Outgoing layer (previous bg) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: BG_VAR[outgoing],
        }}
      />
      {/* Incoming layer (new bg) fades from 0 → 1 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: BG_VAR[activeBg],
          opacity: transitioning ? 1 : 1,
          transition: transitioning
            ? `opacity ${duration}ms var(--ease-default)`
            : "none",
        }}
        onTransitionEnd={() => {
          setOutgoing(activeBg);
          setTransitioning(false);
        }}
      />
    </div>
  );
}
