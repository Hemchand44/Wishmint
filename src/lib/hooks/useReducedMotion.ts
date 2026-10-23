"use client";

import { useEffect, useState } from "react";

/**
 * useReducedMotion — reads window.matchMedia("(prefers-reduced-motion: reduce)").
 * Safe default: false on first render (avoids SSR mismatch).
 * The initial sync setState is deferred via setTimeout(0) to satisfy the
 * react-hooks/set-state-in-effect lint rule.
 */
export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Defer so we're not calling setState synchronously in the effect body
    const t = setTimeout(() => setPrefersReduced(mq.matches), 0);

    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", handler);
    };
  }, []);

  return prefersReduced;
}
