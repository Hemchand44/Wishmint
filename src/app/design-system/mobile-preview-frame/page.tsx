"use client";

import { MobilePreviewFrame } from "@/components/studio/MobilePreviewFrame";
import { EnvelopeReveal } from "@/components/film/EnvelopeReveal";
import { DemoShell } from "../_components/DemoShell";
import { useState } from "react";

export default function MobilePreviewFrameDemo() {
  const [envelopeKey, setEnvelopeKey] = useState(0);

  return (
    <DemoShell
      title="MobilePreviewFrame"
      location="studio/"
      description="iPhone-shaped container (375px) used in the Gift Studio to show a live preview of the film. Desktop: right panel. Mobile (Phase 3): bottom sheet via Preview gift button."
    >
      <section>
        <h2 className="demo-section-title">Phone shell with EnvelopeReveal</h2>
        <div
          className="demo-card flex flex-col items-center gap-4"
          style={{ overflowX: "auto" }}
        >
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
              maxWidth: "480px",
              textAlign: "center",
            }}
          >
            In the Gift Studio, this frame shows the gift as the sender builds
            it — live preview before publishing.
          </p>

          <MobilePreviewFrame label="Live Preview">
            <div
              key={envelopeKey}
              style={{ height: "100%", background: "var(--color-bg)" }}
            >
              <EnvelopeReveal
                recipientName="Aarav"
                onOpen={() =>
                  setTimeout(() => setEnvelopeKey((k) => k + 1), 1200)
                }
              />
            </div>
          </MobilePreviewFrame>

          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              color: "var(--color-muted)",
              opacity: 0.55,
            }}
          >
            Tap the envelope to open — auto-resets after 1.2s
          </p>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Empty shell</h2>
        <div
          className="demo-card flex flex-col items-center"
          style={{ overflowX: "auto" }}
        >
          <MobilePreviewFrame label="Preview">
            <div
              style={{
                height: "100%",
                background: "var(--color-bg)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "var(--space-3)",
                padding: "var(--space-8)",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-sm)",
                  color: "var(--color-muted)",
                  textAlign: "center",
                  opacity: 0.5,
                }}
              >
                Your gift preview will appear here as you build it.
              </p>
            </div>
          </MobilePreviewFrame>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Spec</h2>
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
                ["Width", "375px (maxWidth: 100%)"],
                ["Border radius", "40px outer, 32px screen"],
                ["Notch", "Dynamic island — 120×34px, absolute top centre"],
                ["Screen height", "812px (overflowY: auto)"],
                ["Phase 3 desktop", "Right panel of two-column studio layout"],
                ["Phase 3 mobile", "Bottom sheet opened by floating Preview gift button"],
              ].map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <td style={{ padding: "10px 0", color: "var(--color-muted)", paddingRight: "var(--space-8)", whiteSpace: "nowrap", verticalAlign: "top" }}>{k}</td>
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
