"use client";

// ============================================================
// Birthday Film — Gift Studio: FieldLabel
// Accessible label with red asterisk for required fields
// and quiet (optional) tag for optional fields.
// ============================================================

import React from "react";

export interface FieldLabelProps {
  htmlFor?: string;
  id?: string;
  label: React.ReactNode;
  required?: boolean;
  hint?: React.ReactNode;
  hideOptional?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: "label" | "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "legend";
}

export function FieldLabel({
  htmlFor,
  id,
  label,
  required = false,
  hint,
  hideOptional = false,
  className = "",
  style,
  as: Component = htmlFor ? "label" : "p",
}: FieldLabelProps) {
  return (
    <Component
      id={id}
      {...(htmlFor ? { htmlFor } : {})}
      className={`field-label ${className}`}
      style={{
        display: "block",
        fontFamily: "var(--font-ui)",
        fontSize: "var(--type-ui-sm)",
        color: "var(--color-text-dark)",
        marginBottom: "var(--space-2)",
        ...style,
      }}
    >
      <span>{label}</span>
      {required ? (
        <>
          <span
            aria-hidden="true"
            style={{
              color: "var(--color-error, #E55353)",
              marginLeft: "4px",
              fontWeight: 700,
            }}
          >
            *
          </span>
          {/* Accessible visually-hidden text for screen readers */}
          <span
            style={{
              position: "absolute",
              width: "1px",
              height: "1px",
              padding: 0,
              margin: "-1px",
              overflow: "hidden",
              clip: "rect(0, 0, 0, 0)",
              whiteSpace: "nowrap",
              borderWidth: 0,
            }}
          >
            {" "}
            (required)
          </span>
        </>
      ) : !hideOptional ? (
        <span
          style={{
            fontSize: "var(--type-ui-xs)",
            opacity: 0.5,
            marginLeft: "6px",
            fontWeight: 400,
          }}
        >
          (optional)
        </span>
      ) : null}
      {hint && (
        <span
          style={{
            display: "block",
            fontSize: "var(--type-ui-xs)",
            opacity: 0.55,
            marginTop: "2px",
            fontWeight: 400,
          }}
        >
          {hint}
        </span>
      )}
    </Component>
  );
}

/** Short top-of-form notice indicating asterisk meaning */
export function FormRequiredNotice({ text = "Fields marked * are required." }: { text?: string }) {
  return (
    <p
      style={{
        fontFamily: "var(--font-ui)",
        fontSize: "var(--type-ui-xs)",
        color: "var(--color-text-dark)",
        opacity: 0.5,
        marginBottom: "var(--space-4)",
      }}
    >
      {text}
    </p>
  );
}
