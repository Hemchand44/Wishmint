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
  /**
   * When true, instantly reveals the full text and fires onComplete.
   * Additive — no behaviour change for existing callers (default: undefined/false).
   */
  showAll?: boolean;
  /** Visual variant: "classic" (ruled cream card) or "blush" (clean ivory-blush sheet with rose greeting & sign-off). */
  variant?: "classic" | "blush";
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
  showAll,
  variant = "classic",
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

  // showAll: fire onComplete asynchronously (avoids setState-in-effect rule)
  const showAllFiredRef = useRef(false);
  useEffect(() => {
    if (!showAll || showAllFiredRef.current) return;
    showAllFiredRef.current = true;
    const id = setTimeout(() => { onCompleteRef.current?.(); }, 0);
    return () => clearTimeout(id);
  }, [showAll]);

  const done = prefersReduced || showAll || (segments.length > 0 && count >= segments.length);

  const completedTextRef = useRef<string | null>(null);
  useEffect(() => {
    if (!segments.length || !done || showAll) return;
    if (completedTextRef.current === text) return;
    completedTextRef.current = text;
    onCompleteRef.current?.();
  }, [done, segments.length, showAll, text]);

  useEffect(() => {
    if (!segments.length || prefersReduced || showAll) return;

    const interval = setInterval(() => {
      setCount((prev) => {
        const next = prev + 1;
        if (next >= segments.length) {
          clearInterval(interval);
          return segments.length;
        }
        return next;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [segments.length, speed, prefersReduced, showAll]);

  const displayedText = done ? text : segments.slice(0, count).join("");

  // Line-height increases slightly for Devanagari
  const isDevanagari = lang === "hi" || lang === "mr" || lang === "ne";
  const lineHeight = isDevanagari ? 1.9 : 1.65;

  if (variant === "blush") {
    const allLines = text.split("\n");
    const firstNonEmptyIdx = allLines.findIndex((l) => l.trim().length > 0);
    const hasGreeting =
      firstNonEmptyIdx >= 0 &&
      allLines[firstNonEmptyIdx].trim().length <= 42 &&
      /[,:\-—]$/.test(allLines[firstNonEmptyIdx].trim());

    let lastNonEmptyIdx = -1;
    for (let i = allLines.length - 1; i >= 0; i--) {
      if (allLines[i].trim().length > 0) {
        lastNonEmptyIdx = i;
        break;
      }
    }
    const hasSignOff =
      lastNonEmptyIdx > firstNonEmptyIdx &&
      allLines[lastNonEmptyIdx].trim().length <= 48 &&
      /^(with love|love,|yours|forever|always|warmly|—|-)/i.test(
        allLines[lastNonEmptyIdx].trim()
      );

    const visibleLines = displayedText.split("\n");
    const scriptFont = isDevanagari
      ? "var(--font-display-deva), var(--font-display), serif"
      : "var(--font-display), var(--font-heading), serif";
    const bodyFont = isDevanagari
      ? "var(--font-ui-deva), var(--font-ui), sans-serif"
      : "var(--font-ui), sans-serif";

    return (
      <div
        style={{
          padding: "28px 24px 32px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <div
          lang={lang}
          aria-label={done ? text : "Letter being revealed…"}
          aria-live="polite"
          aria-atomic="false"
          style={{
            fontFamily: bodyFont,
            fontSize: "0.975rem",
            lineHeight: isDevanagari ? 1.9 : 1.7,
            color: "var(--color-ink-strong, #3A2C30)",
          }}
        >
          {visibleLines.map((line, i) => {
            const isGreeting = hasGreeting && i === firstNonEmptyIdx;
            const isSignOff = hasSignOff && i === lastNonEmptyIdx;
            const isLastVisible = i === visibleLines.length - 1;

            if (!line && !isLastVisible) {
              return <div key={i} style={{ height: "0.85em" }} aria-hidden="true" />;
            }

            return (
              <p
                key={i}
                style={{
                  margin: isGreeting
                    ? "0 0 14px"
                    : isSignOff
                    ? "18px 0 0"
                    : "0 0 4px",
                  fontFamily: isGreeting || isSignOff ? scriptFont : bodyFont,
                  fontStyle: isGreeting || isSignOff ? "italic" : "normal",
                  fontWeight: isGreeting || isSignOff ? 500 : 400,
                  fontSize: isGreeting
                    ? "clamp(1.375rem, 5vw, 1.625rem)"
                    : isSignOff
                    ? "clamp(1.25rem, 4.5vw, 1.5rem)"
                    : "0.975rem",
                  color:
                    isGreeting || isSignOff
                      ? "var(--color-accent-strong, #B74B64)"
                      : "var(--color-ink-strong, #3A2C30)",
                  textAlign: isSignOff ? "right" : "left",
                  whiteSpace: "pre-wrap",
                }}
              >
                {line}
                {isLastVisible && !done && (
                  <span
                    className="inline-block w-[2px] ml-[1px] align-middle"
                    style={{
                      height: "1.1em",
                      background: "var(--color-accent, #B76E79)",
                      animation: "cursorBlink 1s var(--ease-default) infinite",
                      verticalAlign: "text-bottom",
                    }}
                    aria-hidden="true"
                  />
                )}
              </p>
            );
          })}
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
