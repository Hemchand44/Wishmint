"use client";

// ============================================================
// Birthday Film — Gift Studio: Plan Chip
// Shows the current tier and lets the user switch tier.
// Tier is read from ?tier= on first mount, then stored in draft.
// ============================================================

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDraft } from "@/lib/studio/DraftContext";
import { TIERS, TierId } from "@/lib/config/pricing";
import en from "@/lib/messages/en.json";

const TIER_ORDER: TierId[] = ["basic", "premium", "deluxe"];

export function PlanChip() {
  const params = useSearchParams();
  const { draft, dispatch } = useDraft();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // On first mount read ?tier= param and hydrate store
  useEffect(() => {
    const tierParam = params.get("tier") as TierId | null;
    if (tierParam && TIERS[tierParam]) {
      dispatch({ type: "SET_TIER", tierId: tierParam });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const currentTier = TIERS[draft.tierId];

  return (
    <div ref={menuRef} style={{ position: "relative", display: "inline-block" }}>
      <button
        id="plan-chip-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Your gift plan: ${currentTier.label}. Change plan.`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "var(--space-2)",
          padding: "6px var(--space-3)",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--theme-accent, var(--color-accent))",
          background: "rgba(255,255,255,0.04)",
          cursor: "pointer",
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-xs)",
          color: "var(--color-text-dark)",
          minHeight: "44px",
          whiteSpace: "nowrap",
          transitionProperty: "background, border-color",
          transitionDuration: "200ms",
          transitionTimingFunction: "var(--ease-default)",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = "rgba(255,255,255,0.08)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.background = "rgba(255,255,255,0.04)")
        }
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
        <span style={{ opacity: 0.55 }}>{(en.studio.steps as Record<string, Record<string, string>>)["5"].planChip}</span>
        <span
          style={{
            color: "var(--theme-accent, var(--color-accent))",
            fontWeight: 500,
          }}
        >
          {currentTier.label}
        </span>
        {/* Chevron */}
        <svg
          width="10"
          height="10"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 200ms var(--ease-default)",
            opacity: 0.5,
          }}
        >
          <path
            d="M2 4l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="listbox"
          aria-label="Choose your gift plan"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            minWidth: "180px",
            background: "#1A1A1C",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "var(--radius-md)",
            boxShadow: "0 16px 48px rgba(0,0,0,0.6)",
            overflow: "hidden",
            zIndex: 100,
          }}
        >
          {TIER_ORDER.map((tierId) => {
            const tier = TIERS[tierId];
            const isSelected = tierId === draft.tierId;
            return (
              <button
                key={tierId}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  dispatch({ type: "SET_TIER", tierId });
                  setOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  padding: "var(--space-3) var(--space-4)",
                  background: isSelected
                    ? "rgba(255,255,255,0.06)"
                    : "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-sm)",
                  color: isSelected
                    ? "var(--theme-accent, var(--color-accent))"
                    : "var(--color-text-dark)",
                  textAlign: "left",
                  transitionProperty: "background",
                  transitionDuration: "150ms",
                  transitionTimingFunction: "var(--ease-default)",
                  minHeight: "44px",
                }}
                onMouseEnter={(e) =>
                  !isSelected &&
                  (e.currentTarget.style.background = "rgba(255,255,255,0.04)")
                }
                onMouseLeave={(e) =>
                  !isSelected && (e.currentTarget.style.background = "transparent")
                }
              >
                <span>{tier.label}</span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-xs)",
                    color: "var(--color-text-dark)",
                    opacity: 0.45,
                  }}
                >
                  ₹{tier.price}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
