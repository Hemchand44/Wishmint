"use client";

// Birthday Film — Gift Studio Step 4: Choose the mood

import en from "@/lib/messages/en.json";
import { useDraft } from "@/lib/studio/DraftContext";
import { TIERS } from "@/lib/config/pricing";
import { THEMES, THEME_ORDER, TONES, ThemeId, getSuggestedTheme } from "@/lib/config/themes";

interface Step4Props {
  onNext: () => void;
  onBack: () => void;
}

const CSS = `
.s4-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
@media (min-width: 640px) {
  .s4-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 639px) {
  .s4-grid {
    grid-template-columns: 1fr;
  }
}
.s4-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  text-align: left;
  cursor: pointer;
  padding: 18px;
  border-radius: 22px;
  background: #FFFDFB;
  border: 1.5px solid rgba(183, 110, 121, 0.22);
  box-shadow: 0 2px 8px rgba(168, 90, 100, 0.04);
  color: var(--color-text-dark);
  font-family: var(--font-ui);
  transition: border-color 200ms var(--ease-default), background 200ms var(--ease-default), box-shadow 200ms var(--ease-default), transform 200ms var(--ease-default);
}
.s4-card[aria-checked="true"] {
  border-color: var(--color-accent);
  background: linear-gradient(135deg, #FFF9F6 0%, #FDF1EB 100%);
  box-shadow: 0 0 0 3.5px rgba(183, 110, 121, 0.18), 0 6px 18px rgba(168, 90, 100, 0.1);
  transform: translateY(-2px);
}
@media (hover: hover) {
  .s4-card:not([aria-disabled="true"]):hover {
    border-color: rgba(183, 110, 121, 0.45);
    transform: translateY(-2px);
    box-shadow: 0 6px 18px rgba(168, 90, 100, 0.09);
  }
}
.s4-card[aria-disabled="true"] {
  opacity: 0.6;
  cursor: default;
}
.s4-card[aria-disabled="true"]:hover {
  transform: none;
}
.s4-card:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
.s4-theme-title {
  font-family: var(--font-heading);
  font-weight: 500;
  font-size: 1.25rem;
  color: var(--color-ink-strong);
}
@media (prefers-reduced-motion: reduce) {
  .s4-card {
    transition: none;
  }
  .s4-card:hover {
    transform: none;
  }
}
`;

export function Step4Mood({ onNext, onBack }: Step4Props) {
  const s = (en.studio.steps as Record<string, Record<string, string>>)["4"];
  const m = en.studio.mood;
  const descriptions = m.descriptions as Record<string, string>;
  const { draft, dispatch } = useDraft();
  const tier = TIERS[draft.tierId];

  const suggestedId: ThemeId | null = draft.tone ? getSuggestedTheme(draft.tone) : null;
  const previewName = draft.recipientName.trim() || m.previewName;

  function isLocked(id: ThemeId): boolean {
    return THEMES[id].minTier === "premium" && tier.themes === 1;
  }

  return (
    <section aria-labelledby="step4-heading" className="step-section">
      <style>{CSS}</style>
      <div className="step-body">
        <h2 id="step4-heading" className="step-heading">
          {s.title}
        </h2>
      <p className="step-sub" style={{ marginBottom: "16px" }}>
        {((en.studio as Record<string, unknown>).requiredNotice as string) ||
          "Fields marked * are required."}
      </p>
      <p className="step-sub">{s.subtitle}</p>

      <div className="s4-grid" role="radiogroup" aria-labelledby="step4-heading" aria-required="true">
        {THEME_ORDER.map((id) => {
          const t = THEMES[id];
          const locked = isLocked(id);
          const selected = draft.themeId === id && !locked;
          return (
            <div key={id} style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                aria-disabled={locked}
                className="s4-card"
                onClick={() => {
                  if (!locked) dispatch({ type: "SET_THEME", themeId: id });
                }}
              >
                {/* Mini envelope preview in this theme */}
                <div
                  style={{
                    background: "linear-gradient(180deg, #FAF3EE 0%, #F5EAE3 100%)",
                    borderRadius: "16px",
                    border: "1px solid rgba(183, 110, 121, 0.14)",
                    padding: "16px",
                    display: "grid",
                    placeItems: "center",
                    gap: "12px",
                  }}
                >
                  <span
                    style={{
                      color: "var(--color-accent-strong)",
                      fontStyle: "italic",
                      fontSize: "var(--type-ui-md)",
                      fontFamily: "var(--font-display), var(--font-display-deva), serif",
                    }}
                  >
                    {m.forLabel.replace("{name}", previewName)}
                  </span>
                  <div
                    style={{
                      position: "relative",
                      width: 120,
                      height: 80,
                      background: t.surface,
                      borderRadius: 4,
                      border: "1px solid var(--color-line)",
                      boxShadow: "0 8px 20px rgba(168, 90, 100, 0.18)",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: "0 0 auto 0",
                        height: 44,
                        background: t.accent,
                        opacity: 0.35,
                        clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        left: "50%",
                        top: 30,
                        width: 18,
                        height: 18,
                        marginLeft: -9,
                        borderRadius: "50%",
                        background: t.accent,
                      }}
                    />
                  </div>
                </div>

                {/* Swatch + Theme Name */}
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span
                    aria-hidden="true"
                    style={{
                      display: "inline-block",
                      width: "14px",
                      height: "14px",
                      borderRadius: "50%",
                      background: t.accent,
                      border: "1px solid var(--color-line)",
                      flexShrink: 0,
                    }}
                  />
                  <span className="s4-theme-title">{t.label}</span>
                </div>

                <span style={{ fontSize: "0.875rem", color: "var(--color-muted)" }}>
                  {descriptions[id]}
                </span>

                {suggestedId === id && draft.tone && !locked && (
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-accent-strong)",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {m.suggested.replace("{tone}", TONES[draft.tone].label)}
                  </span>
                )}
                {locked && (
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-text-dark)",
                      opacity: 0.82,
                    }}
                  >
                    {m.lockedNote}
                  </span>
                )}
              </button>

              {locked && (
                <button
                  type="button"
                  className="studio-ghost-btn"
                  onClick={() => dispatch({ type: "SET_TIER", tierId: "premium" })}
                >
                  {m.switchTo}
                </button>
              )}
            </div>
          );
        })}
      </div>

      </div>

      <div className="step-actions">
        <button id="step4-back" onClick={onBack} className="studio-ghost-btn" aria-label="Back to step 3">
          Back
        </button>
        <button id="step4-next" onClick={onNext} className="studio-primary-btn">
          Continue
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            style={{ marginLeft: "var(--space-2)" }}
          >
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
