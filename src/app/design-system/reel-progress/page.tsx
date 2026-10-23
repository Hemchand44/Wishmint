"use client";

import { useState } from "react";
import { ReelProgress } from "@/components/ui/ReelProgress";
import { DemoShell } from "../_components/DemoShell";

export default function ReelProgressDemo() {
  const [filmCurrent, setFilmCurrent] = useState(1);
  const [builderCurrent, setBuilderCurrent] = useState(0);

  return (
    <DemoShell
      title="ReelProgress"
      location="ui/"
      description="35mm film-strip progress indicator. variant='film' for the public page. variant='builder' for the Gift Studio. Frames are tappable."
    >
      <section>
        <h2 className="demo-section-title">Film variant (6 scenes)</h2>
        <div className="demo-card">
          <ReelProgress
            total={6}
            current={filmCurrent}
            variant="film"
            onJump={setFilmCurrent}
            className="mb-6"
          />
          <div className="demo-row">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                onClick={() => setFilmCurrent(i)}
                className="px-3 py-1 rounded-full border text-sm transition-all duration-200"
                style={{
                  borderColor:
                    filmCurrent === i
                      ? "var(--theme-accent, var(--color-accent))"
                      : "rgba(255,255,255,0.15)",
                  color:
                    filmCurrent === i
                      ? "var(--theme-accent, var(--color-accent))"
                      : "var(--color-muted)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-xs)",
                  transitionTimingFunction: "var(--ease-default)",
                }}
              >
                Scene {i + 1}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Builder variant (5 steps)</h2>
        <div className="demo-card">
          <ReelProgress
            total={5}
            current={builderCurrent}
            variant="builder"
            onJump={setBuilderCurrent}
            className="mb-6"
          />
          <div className="demo-row">
            {["Who is this for", "Memories", "Moments", "Mood", "Seal the gift"].map((label, i) => (
              <button
                key={i}
                onClick={() => setBuilderCurrent(i)}
                className="px-3 py-1 rounded-full border text-sm transition-all duration-200"
                style={{
                  borderColor:
                    builderCurrent === i
                      ? "var(--theme-accent, var(--color-accent))"
                      : "rgba(255,255,255,0.15)",
                  color:
                    builderCurrent === i
                      ? "var(--theme-accent, var(--color-accent))"
                      : "var(--color-muted)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-xs)",
                  transitionTimingFunction: "var(--ease-default)",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Mobile overflow (10 scenes)</h2>
        <div className="demo-card" style={{ maxWidth: "320px" }}>
          <ReelProgress
            total={10}
            current={4}
            variant="film"
            onJump={() => {}}
          />
        </div>
      </section>
    </DemoShell>
  );
}
