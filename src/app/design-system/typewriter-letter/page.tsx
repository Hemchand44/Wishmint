"use client";

import { useState } from "react";
import { TypewriterLetter } from "@/components/film/TypewriterLetter";
import { DemoShell } from "../_components/DemoShell";
import { giftAarav } from "@/lib/mock/gift-aarav";

const HINDI_LETTER = `प्रिय आरव,

तुम्हारे साथ बिताया हर पल एक खूबसूरत याद है।
यह दिन हमेशा याद रहेगा।

जन्मदिन मुबारक हो!`;

export default function TypewriterLetterDemo() {
  const [enKey, setEnKey] = useState(0);
  const [hiKey, setHiKey] = useState(0);
  const [enDone, setEnDone] = useState(false);
  const [hiDone, setHiDone] = useState(false);

  return (
    <DemoShell
      title="TypewriterLetter"
      location="film/"
      description="Grapheme-aware typewriter reveal using Intl.Segmenter. Devanagari conjuncts and matras are never split. Blinking cursor (no linear). prefers-reduced-motion: shows full text instantly."
    >
      <section>
        <h2 className="demo-section-title">English — 40ms per grapheme</h2>
        <div className="demo-card" data-theme="warm-letters">
          <TypewriterLetter
            key={enKey}
            text={giftAarav.letter}
            lang="en"
            speed={40}
            onComplete={() => setEnDone(true)}
          />
          <div className="demo-row" style={{ marginTop: "var(--space-4)" }}>
            <button
              onClick={() => { setEnKey((k) => k + 1); setEnDone(false); }}
              className="px-4 py-1.5 rounded-full border text-sm transition-all duration-200"
              style={{
                borderColor: "rgba(255,255,255,0.15)",
                color: "var(--color-muted)",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                transitionTimingFunction: "var(--ease-default)",
              }}
            >
              Replay
            </button>
            {enDone && (
              <span
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-xs)",
                  color: "var(--theme-accent, var(--color-accent))",
                  opacity: 0.8,
                }}
              >
                onComplete fired ✓
              </span>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Hindi (Devanagari) — 60ms per grapheme</h2>
        <div className="demo-card" data-theme="warm-letters">
          <TypewriterLetter
            key={hiKey}
            text={HINDI_LETTER}
            lang="hi"
            speed={60}
            onComplete={() => setHiDone(true)}
          />
          <div className="demo-row" style={{ marginTop: "var(--space-4)" }}>
            <button
              onClick={() => { setHiKey((k) => k + 1); setHiDone(false); }}
              className="px-4 py-1.5 rounded-full border text-sm transition-all duration-200"
              style={{
                borderColor: "rgba(255,255,255,0.15)",
                color: "var(--color-muted)",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                transitionTimingFunction: "var(--ease-default)",
              }}
            >
              Replay
            </button>
            {hiDone && (
              <span
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-xs)",
                  color: "var(--theme-accent, var(--color-accent))",
                  opacity: 0.8,
                }}
              >
                onComplete fired ✓
              </span>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Fast preview — 8ms per grapheme</h2>
        <div className="demo-card" data-theme="rose-gold">
          <TypewriterLetter
            key={enKey + 100}
            text="Some birthdays deserve more than a WhatsApp message."
            lang="en"
            speed={8}
          />
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Spec notes</h2>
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
                ["Segmentation", "Intl.Segmenter with grapheme granularity"],
                ["Cursor animation", "cursorBlink 1s var(--ease-default) infinite"],
                ["Default speed", "40ms / grapheme"],
                ["Devanagari line-height", "1.9 (vs 1.65 for Latin)"],
                ["Reduced motion", "Full text shown instantly; cursor static"],
                ["Font (Latin)", "var(--font-display) — Cormorant Garamond italic"],
                ["Font (Devanagari)", "var(--font-display-deva) — Noto Serif Devanagari"],
              ].map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <td style={{ padding: "10px 0", color: "var(--color-muted)", paddingRight: "var(--space-8)", whiteSpace: "nowrap" }}>{k}</td>
                  <td style={{ padding: "10px 0", color: "var(--theme-accent, var(--color-accent))" }}>
                    <code style={{ fontSize: "0.85em" }}>{v}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DemoShell>
  );
}
