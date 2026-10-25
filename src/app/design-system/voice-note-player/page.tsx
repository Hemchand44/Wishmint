"use client";

import { VoiceNotePlayer } from "@/components/film/VoiceNotePlayer";
import { DemoShell } from "../_components/DemoShell";

export default function VoiceNotePlayerDemo() {
  return (
    <DemoShell
      title="VoiceNotePlayer"
      location="film/"
      description="Custom audio player with animated waveform bars driven by Web Audio API AnalyserNode. Mounts with preload=none. Bars animate to the actual frequency data when playing. Reduced motion: bars are static."
    >
      <section>
        <h2 className="demo-section-title">No audio src (Phase 1 placeholder)</h2>
        <div className="demo-card" style={{ maxWidth: "560px" }}>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
              marginBottom: "var(--space-6)",
            }}
          >
            In Phase 1, no audio file exists. The player shows in its default
            idle state. Waveform bars will animate via Web Audio API when a real
            src is provided.
          </p>
          <VoiceNotePlayer
            src={undefined}
            duration={47}
            onSkip={() => alert("onSkip fired — would advance to TypewriterLetter")}
          />
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">With a real audio src</h2>
        <div className="demo-card" style={{ maxWidth: "560px" }}>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
              marginBottom: "var(--space-6)",
            }}
          >
            Pass a valid mp3/ogg URL as{" "}
            <code style={{ color: "var(--theme-accent, var(--color-accent))" }}>src</code>.
            The audio only loads on first play (
            <code style={{ color: "var(--theme-accent, var(--color-accent))" }}>
              {"preload=\"none\""}
            </code>
            ).
          </p>
          {/* Using a public domain audio sample */}
          <VoiceNotePlayer
            src="https://upload.wikimedia.org/wikipedia/commons/3/3e/04_-_Vivaldi_Spring_mvt_1_Allegro_-_John_Harrison_violin.ogg"
            duration={0}
            onSkip={() => {}}
          />
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              color: "var(--color-muted)",
              opacity: 0.5,
              marginTop: "var(--space-3)",
            }}
          >
            Demo audio: Vivaldi — Spring (public domain, Wikimedia Commons)
          </p>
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
                ["Waveform bars", "32 bars, driven by AnalyserNode (fftSize 64)"],
                ["Preload", "none — loads only on first play"],
                ["Playback position", "Updates via ontimeupdate"],
                ["Reduced motion", "Bars static at 0.15 amplitude"],
                ["Skip CTA", "onSkip() — advances to TypewriterLetter scene"],
                ["Mobile layout", "Anchored bottom, full-width"],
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
