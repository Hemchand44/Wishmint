"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemeSwitcher, useTheme } from "@/components/ui/ThemeSwitcher";
import { ThemeId, THEME_ORDER, THEMES, DEFAULT_THEME } from "@/lib/config/themes";

const COMPONENTS = [
  { slug: "cinematic-button",    label: "CinematicButton",    location: "ui/",     desc: "Primary, ghost, and text variants" },
  { slug: "reel-progress",       label: "ReelProgress",       location: "ui/",     desc: "Film-strip progress for film & builder" },
  { slug: "theme-switcher",      label: "ThemeSwitcher",      location: "ui/",     desc: "4-theme swatch selector" },
  { slug: "envelope-reveal",     label: "EnvelopeReveal",     location: "film/",   desc: "Sealed envelope with 700ms open animation" },
  { slug: "chapter-section",     label: "ChapterSection",     location: "film/",   desc: "Polaroid memory chapters with auto-advance" },
  { slug: "polaroid-photo",      label: "PolaroidPhoto",      location: "film/",   desc: "Single polaroid with develop effect" },
  { slug: "typewriter-letter",   label: "TypewriterLetter",   location: "film/",   desc: "Grapheme-correct typewriter reveal" },
  { slug: "voice-note-player",   label: "VoiceNotePlayer",    location: "film/",   desc: "Waveform audio player" },
  { slug: "confetti-finale",     label: "ConfettiFinale",     location: "film/",   desc: "Final birthday scene with canvas confetti" },
  { slug: "music-toggle",        label: "MusicToggle",        location: "film/",   desc: "Background music toggle with pulse" },
  { slug: "mobile-preview-frame",label: "MobilePreviewFrame", location: "studio/", desc: "Phone shell for gift preview" },
];

export default function DesignSystemIndex() {
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(DEFAULT_THEME);
  const { apply } = useTheme();

  const handleThemeChange = (id: ThemeId) => {
    setCurrentTheme(id);
    apply(id);
  };

  const uiComponents    = COMPONENTS.filter((c) => c.location === "ui/");
  const filmComponents  = COMPONENTS.filter((c) => c.location === "film/");
  const studioComponents= COMPONENTS.filter((c) => c.location === "studio/");

  return (
    <main
      className="min-h-dvh px-6 py-12 sm:px-12 sm:py-16"
      style={{ background: "var(--color-bg)" }}
    >
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-12">
        <p
          className="mb-2 tracking-widest uppercase"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-muted)",
            letterSpacing: "0.18em",
          }}
        >
          Phase 1
        </p>
        <h1
          className="mb-4"
          style={{
            fontFamily: "var(--font-display), serif",
            fontSize: "var(--type-display-md)",
            fontWeight: 300,
            color: "var(--color-text-dark)",
          }}
        >
          Design System
        </h1>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-md)",
            color: "var(--color-muted)",
            maxWidth: "520px",
          }}
        >
          Birthday Film — 11 components, 4 themes, 2 mock gifts (English + Hindi).
          All animations respect <code className="text-[var(--theme-accent)]">prefers-reduced-motion</code>.
        </p>

        {/* Theme switcher */}
        <div className="mt-8">
          <p
            className="mb-3"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
            }}
          >
            Active theme
          </p>
          <ThemeSwitcher current={currentTheme} onChange={handleThemeChange} />
          <p
            className="mt-2"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              color: "var(--color-muted)",
              opacity: 0.6,
            }}
          >
            Theme changes apply globally to all demo pages via <code>data-theme</code> attribute.
          </p>
        </div>
      </div>

      {/* Component groups */}
      {[
        { title: "UI Primitives", components: uiComponents },
        { title: "Film Components", components: filmComponents },
        { title: "Studio Components", components: studioComponents },
      ].map((group) => (
        <section key={group.title} className="max-w-4xl mx-auto mb-14">
          <h2
            className="mb-5 pb-3 border-b"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              fontWeight: 500,
              color: "var(--color-muted)",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              borderColor: "rgba(255,255,255,0.07)",
            }}
          >
            {group.title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.components.map((comp) => (
              <Link
                key={comp.slug}
                href={`/design-system/${comp.slug}`}
                className="group block rounded-2xl border p-5 transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  borderColor: "rgba(255,255,255,0.07)",
                  transitionTimingFunction: "var(--ease-default)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor =
                    "var(--theme-accent, var(--color-accent))";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)";
                }}
              >
                <span
                  className="block mb-1"
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-xs)",
                    color: "var(--theme-accent, var(--color-accent))",
                    letterSpacing: "0.08em",
                    opacity: 0.7,
                  }}
                >
                  {comp.location}
                </span>
                <span
                  className="block mb-2"
                  style={{
                    fontFamily: "var(--font-display), serif",
                    fontSize: "1.15rem",
                    fontWeight: 400,
                    color: "var(--color-text-dark)",
                  }}
                >
                  {comp.label}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-sm)",
                    color: "var(--color-muted)",
                  }}
                >
                  {comp.desc}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* Token preview */}
      <section className="max-w-4xl mx-auto mb-14">
        <h2
          className="mb-5 pb-3 border-b"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            fontWeight: 500,
            color: "var(--color-muted)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            borderColor: "rgba(255,255,255,0.07)",
          }}
        >
          Colour Tokens — Current Theme: {THEMES[currentTheme].label}
        </h2>
        <div className="flex flex-wrap gap-4">
          {[
            { label: "bg", var: "var(--color-bg)", hex: "#0E0E10" },
            { label: "surface", var: "var(--color-surface)", hex: "#F7F2EA" },
            { label: "accent (brand)", var: "var(--color-accent)", hex: "#B76E79" },
            { label: "theme-accent", var: "var(--theme-accent)", hex: THEMES[currentTheme].accent },
            { label: "theme-surface", var: "var(--theme-surface)", hex: THEMES[currentTheme].surface },
            { label: "muted", var: "var(--color-muted)", hex: "#7A7670" },
            { label: "text-dark", var: "var(--color-text-dark)", hex: "#F5F1E8" },
          ].map((token) => (
            <div key={token.label} className="flex flex-col items-start gap-1.5">
              <div
                className="w-12 h-12 rounded-xl border border-white/10"
                style={{ background: token.var }}
                title={token.hex}
              />
              <span
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-xs)",
                  color: "var(--color-muted)",
                }}
              >
                {token.label}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
