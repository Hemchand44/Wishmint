"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "ghost" | "text";
type Size = "sm" | "md" | "lg";

interface CinematicButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-[var(--type-ui-sm)] min-h-[36px]",
  md: "px-6 py-3 text-[var(--type-ui-md)] min-h-[44px]",
  lg: "px-8 py-4 text-[var(--type-ui-md)] min-h-[52px] tracking-wide",
};

const variantClasses: Record<Variant, string> = {
  primary: [
    "bg-[var(--theme-accent,var(--color-accent))]",
    "text-[var(--color-bg)]",
    "font-medium",
    "hover:bg-[var(--theme-accent-hover,var(--color-accent-hover))]",
    "shadow-[0_2px_16px_rgba(0,0,0,0.3)]",
    "hover:shadow-[0_4px_24px_rgba(0,0,0,0.4)]",
    "hover:translate-y-[-1px]",
    "active:translate-y-0",
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0",
  ].join(" "),

  ghost: [
    "border border-[var(--theme-accent,var(--color-accent))]",
    "text-[var(--theme-accent,var(--color-accent))]",
    "hover:bg-[var(--theme-accent,var(--color-accent))]/10",
    "disabled:opacity-40 disabled:cursor-not-allowed",
  ].join(" "),

  text: [
    "text-[var(--color-muted)]",
    "underline underline-offset-4",
    "hover:text-[var(--color-text-dark)]",
    "disabled:opacity-40 disabled:cursor-not-allowed",
    "px-0 py-1",
  ].join(" "),
};

/**
 * CinematicButton
 * The primary interactive element across the whole product.
 * Transitions use --ease-default (no linear).
 */
const CinematicButton = forwardRef<HTMLButtonElement, CinematicButtonProps>(
  ({ variant = "primary", size = "md", className = "", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={[
          "relative inline-flex items-center justify-center",
          "rounded-full",
          "transition-[background-color,color,border-color,box-shadow,transform,opacity] duration-200",
          "cursor-pointer select-none",
          "focus-visible:outline-2 focus-visible:outline-offset-3",
          "focus-visible:outline-[var(--theme-accent,var(--color-accent))]",
          sizeClasses[size],
          variantClasses[variant],
          className,
        ].join(" ")}
        style={{
          transitionTimingFunction: "var(--ease-default)",
          fontFamily: "var(--font-ui)",
        }}
        {...props}
      >
        {children}
      </button>
    );
  }
);

CinematicButton.displayName = "CinematicButton";

export { CinematicButton };
