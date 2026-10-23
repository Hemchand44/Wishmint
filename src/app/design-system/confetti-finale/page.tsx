"use client";

import { useState } from "react";
import { ConfettiFinale } from "@/components/film/ConfettiFinale";
import { DemoShell } from "../_components/DemoShell";

export default function ConfettiFinaleDemo() {
  const [key, setKey] = useState(0);

  return (
    <DemoShell
      title="ConfettiFinale"
      location="film/"
      description="Full-screen birthday finale. Canvas-based confetti from two corners. Large expressive typography. Save and Create CTAs. Only shown once as the last scene of the film."
      fullWidth
    >
      {/* Replay button pinned at top */}
      <div
        className="absolute top-14 right-6 z-30"
        style={{ pointerEvents: "auto" }}
      >
        <button
          onClick={() => setKey((k) => k + 1)}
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
          Replay confetti
        </button>
      </div>

      <ConfettiFinale
        key={key}
        recipientName="Aarav"
        lang="en"
        onSave={() => alert("Save fired")}
        onCreateNew={() => alert("Create new fired")}
      />
    </DemoShell>
  );
}
