"use client";

import { useContext } from "react";
import { StoryContext } from "./StoryContext";
import type { SceneDef } from "./types";

interface SceneDockProps {
  scenes: SceneDef[];
  currentIndex: number;
  highestIndex: number;
  isDone: boolean;
  reducedMotion: boolean;
  onPrev(): void;
  onNext(): void;
}

const DOCK_CSS = `
@keyframes dockNextPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-accent) 50%, transparent);
  }
  50% {
    box-shadow: 0 0 0 7px color-mix(in srgb, var(--color-accent) 0%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) {
  @keyframes dockNextPulse { 0%, 100% {} }
}
`;

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SceneDock({
  scenes,
  currentIndex,
  highestIndex,
  isDone,
  reducedMotion,
  onPrev,
  onNext,
}: SceneDockProps) {
  const { restart, goTo } = useContext(StoryContext);
  const total = scenes.length;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === total - 1;
  const scene = scenes[currentIndex];

  return (
    <>
      <style>{DOCK_CSS}</style>
      <nav
        aria-label="Story progress"
        style={{
          position: "absolute",
          bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
          left: "16px",
          right: "16px",
          height: "64px",
          borderRadius: "999px",
          background:
            "color-mix(in srgb, var(--color-surface) 92%, transparent)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid var(--color-line)",
          boxShadow: "var(--shadow-soft)",
          display: "flex",
          alignItems: "center",
          padding: "0 8px",
          gap: "8px",
          zIndex: 30,
          boxSizing: "border-box",
        }}
      >
        {/* Previous */}
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          aria-label="Previous scene"
          style={{
            flexShrink: 0,
            width: "44px",
            height: "44px",
            borderRadius: "50%",
            border: "1.5px solid var(--color-line)",
            background: "transparent",
            color: "var(--color-ink-strong)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: isFirst ? "default" : "pointer",
            opacity: isFirst ? 0.3 : 1,
            transition: "opacity 200ms var(--ease-default)",
            padding: 0,
          }}
        >
          <ChevronLeft />
        </button>

        {/* Centre: scene name + dot/pill progress */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <span
            style={{
              fontFamily: "'DM Sans', var(--font-ui), sans-serif",
              fontWeight: 600,
              fontSize: "0.8125rem",
              lineHeight: 1.1,
              color: "var(--color-ink-strong)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "100%",
            }}
          >
            {scene?.displayName ?? ""}
          </span>

          {/* Circular dots with pill for active scene */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "2px",
              maxWidth: "100%",
            }}
          >
            {scenes.map((s, i) => {
              const isCurrent = i === currentIndex;
              const isVisited = i < currentIndex && i <= highestIndex;
              const canJump = i <= highestIndex + 1;

              return (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`${s.displayName}, scene ${i + 1} of ${total}`}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => { if (canJump) goTo(i); }}
                  disabled={!canJump}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "6px 3px",
                    minHeight: "20px",
                    background: "transparent",
                    border: "none",
                    cursor: canJump ? "pointer" : "default",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      display: "block",
                      width: isCurrent ? "18px" : "6px",
                      height: "6px",
                      borderRadius: "999px",
                      background: isCurrent
                        ? "var(--color-accent)"
                        : isVisited
                          ? "color-mix(in srgb, var(--color-accent) 55%, transparent)"
                          : "transparent",
                      border: isCurrent || isVisited
                        ? "none"
                        : "1.5px solid color-mix(in srgb, var(--color-muted) 45%, transparent)",
                      boxSizing: "border-box",
                      transition: "width 250ms var(--ease-default), background 250ms var(--ease-default)",
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Counter */}
        <span
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "0.75rem",
            fontWeight: 500,
            color: "var(--color-muted)",
            flexShrink: 0,
            whiteSpace: "nowrap",
            paddingRight: "2px",
          }}
        >
          {currentIndex + 1}/{total}
        </span>

        {/* Next / Watch again */}
        {isLast ? (
          <button
            type="button"
            onClick={restart}
            aria-label="Watch again"
            style={{
              flexShrink: 0,
              height: "44px",
              padding: "0 14px",
              borderRadius: "999px",
              border: "none",
              background: "var(--color-cta-bg)",
              color: "var(--color-cta-text)",
              fontFamily: "var(--font-ui)",
              fontSize: "0.8125rem",
              fontWeight: 500,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Watch again
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            aria-label="Next scene"
            style={{
              flexShrink: 0,
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              border: "none",
              background: "var(--color-cta-bg)",
              color: "var(--color-cta-text)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 0,
              animation:
                isDone && !reducedMotion
                  ? "dockNextPulse 1.8s var(--ease-default) infinite"
                  : "none",
            }}
          >
            <ChevronRight />
          </button>
        )}
      </nav>
    </>
  );
}

