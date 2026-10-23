"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

// Lazy-load the heavy inner component so it does not affect first paint
const DemoSectionInner = dynamic(
  () =>
    import("./DemoSectionInner").then((m) => ({
      default: m.DemoSectionInner,
    })),
  {
    ssr: false,
    loading: () => (
      // Placeholder while the JS bundle loads
      <div
        style={{
          minHeight: "600px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        aria-hidden="true"
      >
        <div
          style={{
            width: "270px",
            height: "480px",
            borderRadius: "40px",
            border: "8px solid #1C1C1E",
            background: "rgba(28,28,30,0.5)",
            opacity: 0.4,
            animation: "demoPulse 2s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
          }}
        />
        <style>{`
          @keyframes demoPulse {
            0%, 100% { opacity: 0.4; }
            50%       { opacity: 0.65; }
          }
          @media (prefers-reduced-motion: reduce) {
            @keyframes demoPulse { 0%, 100% { opacity: 0.4; } }
          }
        `}</style>
      </div>
    ),
  }
);


/**
 * DemoSection — lazy-loads DemoSectionInner when the section
 * enters the viewport (IntersectionObserver, ~400px threshold).
 * This keeps the demo's heavy animation/image code out of the
 * critical first-paint bundle.
 * prefersReduced is now read via useReducedMotion hook internally.
 */
export function DemoSection() {
  const prefersReduced = useReducedMotion();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "400px 0px", // start loading 400px before visible
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div id="demo" ref={sentinelRef}>
      {shouldRender && <DemoSectionInner prefersReduced={prefersReduced} />}
    </div>
  );
}
