"use client";

// ============================================================
// Birthday Film — Gift Studio: Plan Chip
// Non-interactive badge pill showing the active launch offer.
// Redesigned for blush theme: warm ivory glass, rose-gold pulse dot,
// struck list price, and crisp typography.
// ============================================================

import { OFFER_LABEL, OFFER_PRICE, LIST_PRICE } from "@/lib/config/offer";
import en from "@/lib/messages/en.json";

export function PlanChip({ free = false }: { free?: boolean }) {
  if (free) {
    return (
      <div role="status" aria-label="Valentine film is free" className="pc-root">
        <span className="pc-dot-wrap" aria-hidden="true">
          <span className="pc-dot-ping" />
          <span className="pc-dot" />
        </span>
        <span className="pc-price">Valentine film · Free</span>
        <style>{`
          .pc-root { display:inline-flex; align-items:center; gap:8px; height:40px; padding:0 14px; border-radius:999px; border:1px solid rgba(46,125,91,0.35); background:linear-gradient(135deg, rgba(255,253,251,0.95) 0%, rgba(231,246,238,0.95) 100%); box-shadow:0 2px 8px rgba(46,125,91,0.10); font-family:var(--font-ui); font-size:var(--type-ui-xs,0.75rem); color:#2e7d5b; white-space:nowrap; user-select:none; }
          .pc-dot-wrap { position:relative; display:flex; align-items:center; justify-content:center; width:8px; height:8px; flex-shrink:0; }
          .pc-dot { position:relative; display:block; width:7px; height:7px; border-radius:50%; background:#2e7d5b; box-shadow:0 0 6px rgba(46,125,91,0.6); }
          .pc-dot-ping { position:absolute; width:100%; height:100%; border-radius:50%; background:#2e7d5b; opacity:0.6; animation:pcPing 2.5s cubic-bezier(0,0,0.2,1) infinite; }
          @keyframes pcPing { 75%,100% { transform:scale(2.2); opacity:0; } }
          .pc-price { font-weight:600; letter-spacing:0.01em; }
          @media (prefers-reduced-motion: reduce) { .pc-dot-ping { animation:none; } }
        `}</style>
      </div>
    );
  }
  const ariaLabel = en.studio.planChipAria
    .replace("{offerLabel}", OFFER_LABEL)
    .replace("{offerPrice}", String(OFFER_PRICE))
    .replace("{listPrice}", String(LIST_PRICE));

  const unlockText = en.studio.planChip.unlock.replace(
    "{price}",
    String(OFFER_PRICE)
  );

  return (
    <div
      role="status"
      aria-label={ariaLabel}
      className="pc-root"
    >
      {/* Accent pulse dot */}
      <span className="pc-dot-wrap" aria-hidden="true">
        <span className="pc-dot-ping" />
        <span className="pc-dot" />
      </span>

      {/* Price */}
      <span className="pc-price">{unlockText}</span>

      {/* Struck list price — hidden below 480px */}
      <span className="pc-list" aria-hidden="true">
        ₹{LIST_PRICE}
      </span>

      <style>{`
        .pc-root {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 40px;
          padding: 0 14px;
          border-radius: 999px;
          border: 1px solid rgba(183, 110, 121, 0.28);
          background: linear-gradient(135deg, rgba(255, 253, 251, 0.95) 0%, rgba(253, 238, 231, 0.9) 100%);
          box-shadow: 0 2px 8px rgba(168, 90, 100, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9);
          font-family: var(--font-ui);
          font-size: var(--type-ui-xs, 0.75rem);
          color: var(--color-ink-strong);
          white-space: nowrap;
          user-select: none;
        }
        .pc-dot-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 8px;
          height: 8px;
          flex-shrink: 0;
        }
        .pc-dot {
          position: relative;
          display: block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--color-accent);
          box-shadow: 0 0 6px rgba(183, 110, 121, 0.6);
        }
        .pc-dot-ping {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: var(--color-accent);
          opacity: 0.6;
          animation: pcPing 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        @keyframes pcPing {
          75%, 100% {
            transform: scale(2.2);
            opacity: 0;
          }
        }
        .pc-price {
          font-weight: 600;
          color: var(--color-ink-strong);
          letter-spacing: 0.01em;
        }
        .pc-list {
          text-decoration: line-through;
          color: var(--color-muted);
          opacity: 0.65;
          font-size: 0.72rem;
        }
        @media (max-width: 479px) {
          .pc-list {
            display: none;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .pc-dot-ping {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
