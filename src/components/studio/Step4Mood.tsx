"use client";

// Birthday Film — Gift Studio Step 4: Choose the mood

import en from "@/lib/messages/en.json";
import { useDraft } from "@/lib/studio/DraftContext";
import { TIERS } from "@/lib/config/pricing";
import { THEMES, THEME_ORDER, TONES, ThemeId, getSuggestedTheme } from "@/lib/config/themes";
import { FieldLabel, FormRequiredNotice } from "./FieldLabel";

interface Step4Props {
  onNext: () => void;
  onBack: () => void;
}

const CSS = `
.s4-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-4)}
.s4-card{width:100%;display:flex;flex-direction:column;gap:var(--space-3);text-align:left;cursor:pointer;
  padding:var(--space-4);border-radius:var(--radius-lg);background:transparent;color:var(--color-text-dark);
  font-family:var(--font-ui);transition:border-color 200ms var(--ease-default),transform 200ms var(--ease-default)}
.s4-card:hover{transform:translateY(-2px)}
.s4-card[aria-disabled="true"]{cursor:default}
.s4-card[aria-disabled="true"]:hover{transform:none}
.s4-card:focus-visible{outline:2px solid var(--color-accent);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.s4-card{transition:none}.s4-card:hover{transform:none}}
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
      <FieldLabel
        id="step4-heading"
        label={s.title}
        required={true}
        as="h2"
        className="step-heading"
        style={{ marginBottom: 0 }}
      />
      <FormRequiredNotice text={(en.studio as Record<string, unknown>).requiredNotice as string || "Fields marked * are required."} />
      <p style={{
        fontFamily: "var(--font-ui)", fontSize: "var(--type-ui-sm)",
        color: "var(--color-text-dark)", opacity: 0.55, marginBottom: "var(--space-8)"
      }}>
        {s.subtitle}
      </p>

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
                style={{
                  border: selected ? `2px solid ${t.accent}` : "1px solid var(--color-border)",
                  opacity: locked ? 0.6 : 1,
                }}
                onClick={() => {
                  if (!locked) dispatch({ type: "SET_THEME", themeId: id });
                }}
              >
                {/* Mini envelope preview in this theme */}
                <div style={{
                  background: "var(--color-bg)", borderRadius: "var(--radius-lg)",
                  padding: "var(--space-4)", display: "grid", placeItems: "center", gap: "var(--space-3)"
                }}>
                  <span style={{
                    color: t.accent, fontStyle: "italic", fontSize: "var(--type-ui-md)",
                    fontFamily: "var(--font-display), var(--font-display-deva), serif"
                  }}>
                    {m.forLabel.replace("{name}", previewName)}
                  </span>
                  <div style={{
                    position: "relative", width: 120, height: 80, background: t.surface,
                    borderRadius: 4, boxShadow: t.shadow
                  }}>
                    <div style={{
                      position: "absolute", inset: "0 0 auto 0", height: 44, background: t.accent,
                      opacity: 0.35, clipPath: "polygon(0 0, 100% 0, 50% 100%)"
                    }} />
                    <span style={{
                      position: "absolute", left: "50%", top: 30, width: 18, height: 18,
                      marginLeft: -9, borderRadius: "50%", background: t.accent
                    }} />
                  </div>
                </div>

                <span style={{
                  fontFamily: "var(--font-display), var(--font-display-deva), serif",
                  fontSize: "var(--type-display-md)"
                }}>
                  {t.label}
                </span>
                <span style={{ fontSize: "var(--type-ui-sm)", opacity: 0.6 }}>{descriptions[id]}</span>

                {suggestedId === id && draft.tone && !locked && (
                  <span style={{ fontSize: "var(--type-ui-xs)", color: t.accent }}>
                    {m.suggested.replace("{tone}", TONES[draft.tone].label)}
                  </span>
                )}
                {locked && (
                  <span style={{ fontSize: "var(--type-ui-xs)", opacity: 0.8 }}>{m.lockedNote}</span>
                )}
              </button>

              {locked && (
                <button type="button" className="studio-ghost-btn"
                  onClick={() => dispatch({ type: "SET_TIER", tierId: "premium" })}>
                  {m.switchTo}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: "var(--space-8)", display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
        <button id="step4-back" onClick={onBack} className="studio-ghost-btn" aria-label="Back to step 3">
          Back
        </button>
        <button id="step4-next" onClick={onNext} className="studio-primary-btn" style={{ flex: 1, minHeight: "44px" }}>
          Continue
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"
            style={{ marginLeft: "var(--space-2)" }}>
            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
}