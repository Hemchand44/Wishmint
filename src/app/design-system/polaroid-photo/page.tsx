"use client";

import { useState } from "react";
import { PolaroidPhoto } from "@/components/film/PolaroidPhoto";
import { DemoShell } from "../_components/DemoShell";
import { giftAarav } from "@/lib/mock/gift-aarav";

export default function PolaroidPhotoDemo() {
  // Re-key to remount and replay the develop animation
  const [keys, setKeys] = useState([0, 1, 2]);

  const remount = (i: number) => {
    setKeys((prev) => {
      const next = [...prev];
      next[i] = prev[i] + 10;
      return next;
    });
  };

  return (
    <DemoShell
      title="PolaroidPhoto"
      location="film/"
      description="Single polaroid with a 2s soft-eased develop effect. Slides in from below, then dark sepia filter lifts to full colour via a rAF loop with cubic easing (no CSS linear). Tape strips for Playful Polaroid theme."
    >
      <section>
        <h2 className="demo-section-title">Develop animation — click to replay</h2>
        <div
          className="demo-card flex flex-wrap gap-10 items-end justify-center"
          data-theme="playful-polaroid"
          style={{ background: "var(--color-bg)", minHeight: "420px" }}
        >
          {giftAarav.photos.map((photo, i) => (
            <div
              key={keys[i]}
              className="flex flex-col items-center gap-3 cursor-pointer"
              onClick={() => remount(i)}
              title="Click to replay develop effect"
            >
              <PolaroidPhoto
                src={photo.src}
                caption={photo.caption}
                tilt={photo.tiltSeed}
                developed={false}
                isLast={i === giftAarav.photos.length - 1}
                hasTapeStrips={true}
                alt={photo.caption}
              />
              <span
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-xs)",
                  color: "var(--color-muted)",
                  opacity: 0.6,
                }}
              >
                click to replay
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Already developed (sepia skipped)</h2>
        <div
          className="demo-card flex flex-wrap gap-8 items-end justify-center"
          data-theme="warm-letters"
          style={{ background: "var(--color-bg)" }}
        >
          {giftAarav.photos.map((photo) => (
            <PolaroidPhoto
              key={photo.id + "-dev"}
              src={photo.src}
              caption={photo.caption}
              tilt={photo.tiltSeed}
              developed={true}
              hasTapeStrips={false}
              alt={photo.caption}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Develop easing — spec</h2>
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
                ["Slide-in", "translateY 500ms --ease-cinematic"],
                ["Develop duration", "2000ms"],
                ["Develop easing", "rAF cubic approximation — no CSS linear"],
                ["Filter start", "var(--theme-develop-tint) opacity(0.4)"],
                ["Filter end", "none (opacity 1)"],
                ["Reduced motion", "Shows already-developed, simple fade-in"],
              ].map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <td style={{ padding: "10px 0", color: "var(--color-muted)", paddingRight: "var(--space-8)", whiteSpace: "nowrap" }}>{k}</td>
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
