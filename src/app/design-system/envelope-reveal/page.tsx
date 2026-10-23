"use client";

import { useState } from "react";
import { EnvelopeReveal } from "@/components/film/EnvelopeReveal";
import { DemoShell } from "../_components/DemoShell";

export default function EnvelopeRevealDemo() {
  const [key, setKey] = useState(0);
  const [opened, setOpened] = useState(false);

  const reset = () => {
    setOpened(false);
    setKey((k) => k + 1);
  };

  return (
    <DemoShell
      title="EnvelopeReveal"
      location="film/"
      description="Scene 0 of the public film. Sealed envelope with recipient name. Tap anywhere (or Enter/Space) to trigger the 700ms cinematic flap animation. Breath-pulse while sealed."
      fullWidth
    >
      {opened ? (
        <div
          className="flex flex-col items-center justify-center min-h-dvh gap-6"
          style={{ background: "var(--color-bg)" }}
        >
          <p
            style={{
              fontFamily: "var(--font-display), serif",
              fontSize: "var(--type-display-md)",
              fontWeight: 300,
              color: "var(--theme-accent, var(--color-accent))",
            }}
          >
            Envelope opened!
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
            }}
          >
            In the film, the next scene (ChapterSection) would animate in here.
          </p>
          <button
            onClick={reset}
            className="px-5 py-2 rounded-full border transition-all duration-200"
            style={{
              borderColor: "var(--theme-accent, var(--color-accent))",
              color: "var(--theme-accent, var(--color-accent))",
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              transitionTimingFunction: "var(--ease-default)",
            }}
          >
            Reset demo
          </button>
        </div>
      ) : (
        <>
          {/* Stacked reset button — visible above the full-screen envelope */}
          <div
            className="absolute top-14 right-6 z-30"
            style={{ pointerEvents: "auto" }}
          >
            <button
              onClick={reset}
              className="px-3 py-1.5 rounded-full border text-xs transition-all duration-200"
              style={{
                borderColor: "rgba(255,255,255,0.15)",
                color: "var(--color-muted)",
                fontFamily: "var(--font-ui)",
                background: "rgba(14,14,16,0.7)",
                backdropFilter: "blur(8px)",
                transitionTimingFunction: "var(--ease-default)",
              }}
            >
              Reset
            </button>
          </div>

          <div key={key} className="relative" style={{ pointerEvents: "auto" }}>
            <EnvelopeReveal recipientName="Aarav" onOpen={() => setOpened(true)} />
          </div>
        </>
      )}
    </DemoShell>
  );
}
