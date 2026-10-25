"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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
  // Respect prefers-reduced-motion
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const segments = useMemo(() => {
    if (!text) return [];
    const segmenter = new Intl.Segmenter(lang, { granularity: "grapheme" });
    return [...segmenter.segment(text)].map((s) => s.segment);
  }, [text, lang]);

  const [count, setCount] = useState(0);
  const [prevText, setPrevText] = useState(text);
  if (text !== prevText) {
    setPrevText(text);
    setCount(0);
  }

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const done = prefersReduced || (segments.length > 0 && count >= segments.length);

  useEffect(() => {
    if (!segments.length) return;

    if (prefersReduced) {
      onCompleteRef.current?.();
      return;
    }

    const interval = setInterval(() => {
      setCount((prev) => {
        const next = prev + 1;
        if (next >= segments.length) {
          clearInterval(interval);
          onCompleteRef.current?.();
        }
        return next;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [segments.length, speed, prefersReduced]);

  const displayedText = done ? text : segments.slice(0, count).join("");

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
