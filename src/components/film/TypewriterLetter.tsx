"use client";

import { useEffect, useRef, useState } from "react";

interface TypewriterLetterProps {
  /** Full letter text */
  text: string;
  /** BCP-47 language tag. Affects font selection and Intl.Segmenter locale. */
  lang?: string;
  /** Delay per grapheme in ms (default 40) */
  speed?: number;
  /** Called when the letter finishes typing */
  onComplete?: () => void;
}

/**
 * TypewriterLetter
 *
 * Reveals text grapheme-by-grapheme using Intl.Segmenter.
 * Devanagari conjuncts and matras are never split mid-reveal.
 * Blinking cursor appears at the end of the current text.
 * prefers-reduced-motion: shows full text instantly.
 */
export function TypewriterLetter({
  text,
  lang = "en",
  speed = 40,
  onComplete,
}: TypewriterLetterProps) {
  const [displayedGraphemes, setDisplayedGraphemes] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const graphemesRef = useRef<string[]>([]);

  // Respect prefers-reduced-motion
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!text) return;

    // Segment the text into grapheme clusters
    const segmenter = new Intl.Segmenter(lang, { granularity: "grapheme" });
    const segments = [...segmenter.segment(text)].map((s) => s.segment);
    graphemesRef.current = segments;

    if (prefersReduced) {
      setDisplayedGraphemes(segments);
      setDone(true);
      onComplete?.();
      return;
    }

    let index = 0;
    setDisplayedGraphemes([]);
    setDone(false);

    intervalRef.current = setInterval(() => {
      index++;
      setDisplayedGraphemes(segments.slice(0, index));
      if (index >= segments.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDone(true);
        onComplete?.();
      }
    }, speed);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, lang, speed]);

  const displayedText = displayedGraphemes.join("");

  // Line-height increases slightly for Devanagari
  const isDevanagari = lang === "hi" || lang === "mr" || lang === "ne";
  const lineHeight = isDevanagari ? 1.9 : 1.65;

  return (
    <div
      className="relative w-full max-w-prose mx-auto"
      style={{ padding: "var(--space-8) var(--space-6)" }}
    >
      {/* Paper card */}
      <div
        className="relative grain-overlay rounded-2xl px-8 py-10 sm:px-12 sm:py-14"
        style={{
          background: "var(--theme-surface, var(--color-surface))",
          boxShadow: "var(--theme-shadow, var(--shadow-card))",
        }}
      >
        {/* Subtle ruled lines */}
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
          aria-hidden="true"
          style={{
            backgroundImage: `repeating-linear-gradient(
              to bottom,
              transparent,
              transparent calc(${lineHeight}em - 1px),
              rgba(0,0,0,0.04) calc(${lineHeight}em - 1px),
              rgba(0,0,0,0.04) calc(${lineHeight}em)
            )`,
            backgroundPosition: "0 var(--space-12)",
          }}
        />

        <p
          lang={lang}
          className="relative whitespace-pre-wrap"
          style={{
            fontFamily: isDevanagari
              ? "var(--font-display-deva), var(--font-display), serif"
              : "var(--font-display), var(--font-display-deva), serif",
            fontSize: "var(--type-body-lg)",
            fontStyle: "italic",
            fontWeight: 400,
            lineHeight,
            color: "var(--color-text-light)",
          }}
          aria-label={done ? text : "Letter being revealed…"}
          aria-live="polite"
          aria-atomic="false"
        >
          {displayedText}

          {/* Blinking cursor */}
          {!done && (
            <span
              className="inline-block w-[2px] ml-[1px] align-middle"
              style={{
                height: "1.1em",
                background: "var(--theme-accent, var(--color-accent))",
                animation: "cursorBlink 1s var(--ease-default) infinite",
                verticalAlign: "text-bottom",
              }}
              aria-hidden="true"
            />
          )}
        </p>
      </div>

      <style>{`
        @keyframes cursorBlink {
          0%, 45% { opacity: 1; }
          55%, 100% { opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes cursorBlink { 0%, 100% { opacity: 1; } }
        }
      `}</style>
    </div>
  );
}
