"use client";

// ============================================================
// Birthday Film — Gift Studio: StudioProgress
// Segmented progress bar for the studio header.
// Each segment is a <button> for keyboard / jump navigation.
// Enhanced for blush theme: rose-gold gradient, ambient glow,
// smooth transitions, and hover tooltips.
// ============================================================

interface StudioProgressProps {
  total: number;
  current: number; // 0-indexed
  onJump?: (i: number) => void;
  labels?: string[];
}

export function StudioProgress({
  total,
  current,
  onJump,
  labels,
}: StudioProgressProps) {
  return (
    <nav aria-label="Gift creation progress" className="sp-nav">
      <ol className="sp-list">
        {Array.from({ length: total }, (_, i) => {
          const isDone = i < current;
          const isCurrent = i === current;
          const label = labels?.[i] ?? "";
          const ariaLabel = `Step ${i + 1} of ${total}${label ? `: ${label}` : ""}`;

          return (
            <li key={i} className="sp-item">
              <button
                type="button"
                className={[
                  "sp-btn",
                  isDone ? "sp-done" : isCurrent ? "sp-current" : "sp-upcoming",
                ].join(" ")}
                aria-label={ariaLabel}
                aria-current={isCurrent ? "step" : undefined}
                title={ariaLabel}
                onClick={() => onJump?.(i)}
                disabled={!onJump}
              >
                <span className="sp-bar" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>

      <style>{`
        .sp-nav {
          width: 100%;
        }
        .sp-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          gap: 6px;
          align-items: center;
          width: 100%;
        }
        .sp-item {
          flex: 1;
          min-width: 0;
        }
        .sp-btn {
          display: flex;
          align-items: center;
          width: 100%;
          min-height: 40px;
          padding: 17px 0;
          box-sizing: border-box;
          border: none;
          background: none;
          cursor: pointer;
          transition: transform 150ms var(--ease-default);
        }
        .sp-btn:disabled {
          cursor: default;
          pointer-events: none;
        }
        .sp-btn:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 3px;
          border-radius: 4px;
        }
        .sp-bar {
          display: block;
          width: 100%;
          height: 6px;
          border-radius: 999px;
          background: rgba(183, 110, 121, 0.16);
          box-shadow: inset 0 1px 2px rgba(168, 90, 100, 0.08);
          transition: background 300ms var(--ease-default), box-shadow 300ms var(--ease-default), transform 200ms var(--ease-default);
        }
        .sp-done .sp-bar {
          background: linear-gradient(90deg, #A85A64 0%, #8F4650 100%);
          box-shadow: 0 1px 3px rgba(143, 70, 80, 0.25);
        }
        .sp-current .sp-bar {
          background: linear-gradient(90deg, #C97E89 0%, #B76E79 50%, #8F4650 100%);
          box-shadow: 0 0 10px rgba(183, 110, 121, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.35);
        }
        @media (hover: hover) {
          .sp-btn:not(:disabled):hover .sp-bar {
            transform: scaleY(1.3);
            background: rgba(183, 110, 121, 0.35);
          }
          .sp-btn.sp-done:not(:disabled):hover .sp-bar,
          .sp-btn.sp-current:not(:disabled):hover .sp-bar {
            background: linear-gradient(90deg, #B76E79 0%, #8F4650 100%);
            box-shadow: 0 0 12px rgba(183, 110, 121, 0.6);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sp-btn,
          .sp-bar {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </nav>
  );
}
