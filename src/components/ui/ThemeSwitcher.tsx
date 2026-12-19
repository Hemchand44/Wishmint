"use client";

import { ThemeId, THEMES, THEME_ORDER, DEFAULT_THEME } from "@/lib/config/themes";

interface ThemeSwitcherProps {
  current: ThemeId;
  onChange: (theme: ThemeId) => void;
  /** If provided, only these theme IDs are selectable (others shown dimmed) */
  availableThemes?: ThemeId[];
}

/**
 * ThemeSwitcher
 * Used on /design-system index to switch between all 4 themes.
 * Each swatch shows the theme's accent and surface colours.
 */
export function ThemeSwitcher({
  current,
  onChange,
  availableThemes,
}: ThemeSwitcherProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose a theme"
      className="flex items-center gap-3 flex-wrap"
    >
      {THEME_ORDER.map((id) => {
        const theme = THEMES[id];
        const isActive = current === id;
        const isAvailable = !availableThemes || availableThemes.includes(id);

        return (
          <button
            key={id}
            role="radio"
            aria-checked={isActive}
            aria-label={`${theme.label} theme${!isAvailable ? " (locked)" : ""}`}
            onClick={() => isAvailable && onChange(id)}
            disabled={!isAvailable}
            className={[
              "relative flex flex-col items-center gap-1.5 rounded-xl p-2 border-2 cursor-pointer",
              "transition-[border-color,transform,box-shadow,opacity] duration-200",
              "min-w-[72px]",
              isActive
                ? "border-[var(--color-text-dark)] scale-105 shadow-lg"
                : "border-transparent hover:border-white/20",
              !isAvailable && "opacity-40 cursor-not-allowed",
            ].join(" ")}
            style={{ transitionTimingFunction: "var(--ease-default)" }}
          >
            {/* Colour preview pill */}
            <span
              className="w-10 h-10 rounded-full border-2 border-white/10 flex-shrink-0"
              style={{
                background: `linear-gradient(135deg, ${theme.accent} 50%, ${theme.surface} 50%)`,
              }}
              aria-hidden="true"
            />
            <span
              className="text-[11px] font-medium leading-tight text-center"
              style={{
                color: "var(--color-text-dark)",
                fontFamily: "var(--font-ui)",
                opacity: 0.75,
              }}
            >
              {theme.label}
            </span>

            {/* Active indicator dot */}
            {isActive && (
              <span
                className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-[var(--color-bg)]"
                style={{ background: theme.accent }}
                aria-hidden="true"
              />
            )}

            {/* Lock icon for unavailable */}
            {!isAvailable && (
              <span
                className="absolute inset-0 flex items-center justify-center rounded-xl bg-[var(--color-bg)]/40"
                aria-hidden="true"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2"/>
                  <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Hook to apply a theme to document.documentElement */
export function useTheme() {
  const apply = (themeId: ThemeId) => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", themeId);
    }
  };
  const reset = () => apply(DEFAULT_THEME);
  return { apply, reset };
}
