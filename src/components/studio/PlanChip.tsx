"use client";

// ============================================================
// Birthday Film — Gift Studio: Plan Chip
// Displays the active launch offer (non-interactive pill).
// ============================================================

import { OFFER_LABEL, OFFER_PRICE, LIST_PRICE } from "@/lib/config/offer";
import en from "@/lib/messages/en.json";

export function PlanChip() {
  const ariaLabel = en.studio.planChipAria
    .replace("{offerLabel}", OFFER_LABEL)
    .replace("{offerPrice}", String(OFFER_PRICE))
    .replace("{listPrice}", String(LIST_PRICE));

  return (
    <div
      role="status"
      aria-label={ariaLabel}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-2)",
        padding: "6px var(--space-3)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--theme-accent, var(--color-accent))",
        background: "rgba(255,255,255,0.04)",
        fontFamily: "var(--font-ui)",
        fontSize: "var(--type-ui-xs)",
        color: "var(--color-text-dark)",
        minHeight: "44px",
        whiteSpace: "nowrap",
        userSelect: "none",
      }}
    >
      {/* Accent dot */}
      <span
        style={{
          display: "inline-block",
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          background: "var(--theme-accent, var(--color-accent))",
          flexShrink: 0,
        }}
        aria-hidden="true"
      />
      <span style={{ opacity: 0.65 }}>{OFFER_LABEL}</span>
      <span
        style={{
          color: "var(--theme-accent, var(--color-accent))",
          fontWeight: 600,
        }}
      >
        ₹{OFFER_PRICE}
      </span>
      <span
        style={{
          textDecoration: "line-through",
          opacity: 0.45,
          fontSize: "11px",
        }}
        aria-hidden="true"
      >
        ₹{LIST_PRICE}
      </span>
    </div>
  );
}
