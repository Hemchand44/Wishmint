"use client";

import { useCallback, useEffect, useRef } from "react";

interface ReelFrameData {
  label: string;
  ariaLabel: string;
}

interface ReelProgressProps {
  /** Total number of frames/steps */
  total: number;
  /** 0-indexed current frame */
  current: number;
  /** Called when user taps a frame to jump */
  onJump?: (index: number) => void;
  /** "film" = public film strip | "builder" = studio steps */
  variant?: "film" | "builder";
  /** Labels for each frame. Defaults to "Scene N" / "Step N" */
  frames?: ReelFrameData[];
  className?: string;
}

function SprocketHole({ className }: { className?: string }) {
  return (
    <span
      className={["w-2 h-2 rounded-sm bg-[var(--color-bg)]/60 flex-shrink-0", className].join(" ")}
      aria-hidden="true"
    />
  );
}

/**
 * ReelProgress
 * A 35mm film-strip style progress indicator.
 * variant="film"    → public film page, fixed at top
 * variant="builder" → Gift Studio step indicator
 */
export function ReelProgress({
  total,
  current,
  onJump,
  variant = "film",
  frames,
  className = "",
}: ReelProgressProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  // On mobile with >8 frames, only show current ± 2
  const MOBILE_WINDOW = 2;

  const getFrameLabel = useCallback(
    (i: number) => {
      if (frames?.[i]) return frames[i].ariaLabel;
      return variant === "builder"
        ? i === total - 1
          ? "Seal the gift"
          : `Step ${i + 1} of ${total}`
        : `Scene ${i + 1} of ${total}`;
    },
    [frames, variant, total]
  );

  // Slide current frame into view
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const frame = strip.querySelector(`[data-frame-index="${current}"]`);
    if (frame) {
      frame.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [current]);

  if (total <= 0) return null;

  const isSealFrame = (i: number) => variant === "builder" && i === total - 1;

  return (
    <div
      role="progressbar"
      aria-valuenow={current + 1}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={variant === "builder" ? "Gift creation progress" : "Film progress"}
      className={[
        "relative flex items-center",
        variant === "film"
          ? "h-7 px-2 bg-[#0A0A0C] rounded-sm overflow-hidden"
          : "h-8 px-2 bg-[#0A0A0C] rounded-md overflow-hidden",
        className,
      ].join(" ")}
    >
      {/* Top sprocket rail */}
      <div className="absolute top-1 left-0 right-0 flex items-center justify-around" aria-hidden="true">
        {Array.from({ length: Math.max(total * 2, 8) }).map((_, i) => (
          <SprocketHole key={i} />
        ))}
      </div>

      {/* Bottom sprocket rail */}
      <div className="absolute bottom-1 left-0 right-0 flex items-center justify-around" aria-hidden="true">
        {Array.from({ length: Math.max(total * 2, 8) }).map((_, i) => (
          <SprocketHole key={i} />
        ))}
      </div>

      {/* Frames strip (scrollable, centred) */}
      <div
        ref={stripRef}
        className="flex items-center gap-1 overflow-x-auto scrollbar-none mx-auto"
        style={{ scrollBehavior: "smooth" }}
      >
        {Array.from({ length: total }).map((_, i) => {
          const state: "upcoming" | "current" | "completed" =
            i < current ? "completed" : i === current ? "current" : "upcoming";

          const frameLabel = getFrameLabel(i);
          const isSeal = isSealFrame(i);

          return (
            <button
              key={i}
              data-frame-index={i}
              aria-label={frameLabel}
              aria-current={state === "current" ? "step" : undefined}
              onClick={() => onJump?.(i)}
              className={[
                "relative flex-shrink-0 rounded-[3px] border transition-all",
                "focus-visible:outline-2 focus-visible:outline-offset-1",
                "focus-visible:outline-[var(--theme-accent,var(--color-accent))]",
                // Extend tap target beyond visual size
                "before:absolute before:inset-[-10px] before:content-['']",
                variant === "film" ? "w-5 h-4" : "w-6 h-5",
                state === "current"
                  ? "border-[var(--theme-accent,var(--color-accent))] shadow-[0_0_6px_var(--theme-accent,var(--color-accent))]"
                  : state === "completed"
                  ? "border-[var(--color-surface)]/60"
                  : "border-white/15",
              ].join(" ")}
              style={{
                background:
                  state === "current"
                    ? "var(--theme-accent, var(--color-accent))"
                    : state === "completed"
                    ? "rgba(247,242,234,0.25)"
                    : "transparent",
                transitionTimingFunction: "var(--ease-default)",
                transitionDuration: "500ms",
                cursor: onJump ? "pointer" : "default",
              }}
            >
              {/* Seal icon on last builder frame */}
              {isSeal && state === "current" && (
                <span
                  className="absolute inset-0 flex items-center justify-center"
                  aria-hidden="true"
                >
                  {/* Wax seal SVG */}
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.8"/>
                    <path d="M12 7v5l3 3" stroke="var(--color-bg)" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
