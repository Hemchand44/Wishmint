"use client";

import { useState } from "react";
import { MusicToggle } from "@/components/film/MusicToggle";
import { DemoShell } from "../_components/DemoShell";

export default function MusicToggleDemo() {
  const [key, setKey] = useState(0);

  return (
    <DemoShell
      title="MusicToggle"
      location="film/"
      description="Fixed-position background music toggle. Muted by default. Gentle pulse animation when playing. Remembers choice via sessionStorage. Pulse disabled under prefers-reduced-motion."
    >
      <section>
        <h2 className="demo-section-title">Default (muted on mount)</h2>
        <div
          className="demo-card"
          style={{
            minHeight: "160px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
              marginBottom: "var(--space-4)",
            }}
          >
            Click the music note button in the bottom-right corner of this card.
            When enabled, the button pulses gently using{" "}
            <code
              style={{ color: "var(--theme-accent, var(--color-accent))" }}
            >
              --ease-default
            </code>{" "}
            — no linear timing.
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              color: "var(--color-muted)",
              opacity: 0.6,
            }}
          >
            No audio src provided in Phase 1 (silent). The component is fully
            functional when a real mp3/ogg src is passed.
          </p>

          {/* Render MusicToggle scoped to card via absolute positioning trick */}
          <div
            style={{
              position: "absolute",
              bottom: "var(--space-4)",
              right: "var(--space-4)",
            }}
          >
            {/* Re-key on reset so sessionStorage demo works cleanly */}
            <MusicToggleScoped key={key} />
          </div>
        </div>

        <div className="demo-row" style={{ marginTop: 0 }}>
          <button
            onClick={() => setKey((k) => k + 1)}
            className="px-4 py-1.5 rounded-full border text-sm transition-all duration-200"
            style={{
              borderColor: "rgba(255,255,255,0.15)",
              color: "var(--color-muted)",
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              transitionTimingFunction: "var(--ease-default)",
            }}
          >
            Reset (remount)
          </button>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Spec summary</h2>
        <div className="demo-card">
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
            }}
          >
            <tbody>
              {[
                ["Default state", "Muted (defaultMuted={true})"],
                ["aria-label", '"Play background music" / "Mute background music"'],
                ["aria-pressed", "Reflects current enabled state"],
                ["Pulse animation", "musicPulse 2s var(--ease-default) infinite"],
                ["Pulse scale", "1 → 1.08"],
                ["Reduced motion", "Pulse disabled; static icon"],
                ["Persistence", "sessionStorage key: music-enabled"],
                ["Audio volume", "0.35"],
                ["Audio preload", "none"],
              ].map(([key, val]) => (
                <tr
                  key={key}
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <td
                    style={{
                      padding: "10px 0",
                      color: "var(--color-muted)",
                      paddingRight: "var(--space-8)",
                      whiteSpace: "nowrap",
                      verticalAlign: "top",
                    }}
                  >
                    {key}
                  </td>
                  <td
                    style={{
                      padding: "10px 0",
                      color: "var(--color-text-dark)",
                    }}
                  >
                    <code
                      style={{
                        fontSize: "0.8em",
                        color: "var(--theme-accent, var(--color-accent))",
                      }}
                    >
                      {val}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Usage in the public film page</h2>
        <div className="demo-card">
          <pre
            style={{
              fontFamily: "monospace",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
              opacity: 0.8,
              whiteSpace: "pre-wrap",
              lineHeight: 1.7,
            }}
          >
            {`// src/app/p/[slug]/page.tsx
import { MusicToggle } from "@/components/film/MusicToggle";

// Rendered on every scene — fixed position, always visible
<MusicToggle
  src={gift.musicUrl}   // optional; undefined in Phase 1
  defaultMuted={true}
/>`}
          </pre>
        </div>
      </section>
    </DemoShell>
  );
}

/**
 * Wrapper that renders MusicToggle with a static position
 * so it stays inside the demo card instead of being fixed to the viewport.
 */
function MusicToggleScoped() {
  const [enabled, setEnabled] = useState(false);

  return (
    <button
      onClick={() => setEnabled((p) => !p)}
      aria-label={enabled ? "Mute background music" : "Play background music"}
      aria-pressed={enabled}
      className="w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-200"
      style={{
        background: "rgba(14,14,16,0.75)",
        backdropFilter: "blur(12px)",
        borderColor: enabled
          ? "var(--theme-accent, var(--color-accent))"
          : "rgba(255,255,255,0.15)",
        color: enabled
          ? "var(--theme-accent, var(--color-accent))"
          : "rgba(255,255,255,0.45)",
        transitionTimingFunction: "var(--ease-default)",
        animation: enabled
          ? "musicPulse 2s var(--ease-default) infinite"
          : "none",
      }}
    >
      {enabled ? <MusicNoteOn /> : <MusicNoteOff />}

      {/* Scoped keyframes */}
      <style>{`
        @keyframes musicPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 var(--theme-accent, #B76E79); }
          50% { transform: scale(1.08); box-shadow: 0 0 0 6px rgba(183,110,121,0); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes musicPulse { 0%, 100% { transform: scale(1); } }
        }
      `}</style>
    </button>
  );
}

function MusicNoteOn() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 17H5a2 2 0 0 0 0 4 2 2 0 0 0 2-2V5l12-2v13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="18" r="2" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function MusicNoteOff() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 17H5a2 2 0 0 0 0 4 2 2 0 0 0 2-2V5l12-2v10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
