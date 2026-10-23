# Birthday Film — UI/UX Specification

> **Single source of truth.** All phases, components, routes, tokens, and rules live here.
> Cross-reference `DESIGN_BRIEF.md` for product intent.

---

## 0. Project Overview

Birthday Film is a **premium, emotional, cinematic digital birthday gift** — not a generic wishes website.
The sender builds a private "film" in the Gift Studio; the recipient opens a private link and experiences it.

---

## 1. Routes

| Route | Phase | Purpose |
|---|---|---|
| `/` | Phase 2 | Landing page — base brand look, **no theme switcher** |
| `/create` | Phase 3 | Gift Studio (5-step wizard) |
| `/p/[slug]` | Phase 4 | Public recipient film page |
| `/design-system` | Phase 1 | Component catalogue (index) |
| `/design-system/[slug]` | Phase 1 | Individual component demo pages |

---

## 2. Themes

### 2.1 Definition

Four named themes. All values expressed **only** as CSS variables — never hard-coded hex in components.

| ID | Label | `--theme-accent` | `--theme-surface` | Suggested by tone |
|---|---|---|---|---|
| `warm-letters` | Warm Letters | `#B8894F` (warm antique brass) | `#F7F2EA` | Family |
| `cinematic-noir` | Cinematic Noir | `#8A9BAE` | `#E8E8E8` | *(none)* |
| `rose-gold` | Rose Gold | `#B76E79` | `#FDF0F2` | Romantic |
| `playful-polaroid` | Playful Polaroid | `#E8A87C` | `#FFFDE7` | Best Friend, Funny |

### 2.2 Default Theme

```ts
export const DEFAULT_THEME: ThemeId = "warm-letters";
```

- **Landing page (`/`)**: Renders with the **base brand look** (`--color-accent: #B76E79` rose gold). No `data-theme` attribute set, no theme switcher shown.
- **Design system index (`/design-system`)**: Starts with `warm-letters` applied. Has a theme switcher for demo purposes only.
- **Gift Studio (`/create`)**: Defaults to `warm-letters` until sender picks a different theme in Step 4.
- **Public page (`/p/[slug]`)**: Reads theme saved with the gift; falls back to `warm-letters`. **Do not use `prefers-color-scheme` to choose the gift theme.**

### 2.3 Theme Application

Apply via `data-theme` attribute on `document.documentElement`.
CSS variables cascade from `[data-theme="..."]` selectors in `tokens.css`.

---

## 3. Design Tokens (Summary)

All tokens live in `src/styles/tokens.css`. Never override in component files.

### Base Palette (brand / landing)

| Variable | Value | Usage |
|---|---|---|
| `--color-bg` | `#0E0E10` | Deep charcoal — page background |
| `--color-surface` | `#F7F2EA` | Warm cream — card/letter surfaces |
| `--color-accent` | `#B76E79` | Rose gold — landing and brand |
| `--color-accent-hover` | `#9C5A64` | Rose gold hover |
| `--color-text-dark` | `#F5F1E8` | Text on dark backgrounds |
| `--color-text-light` | `#1A1A1A` | Text on light backgrounds |
| `--color-muted` | `#7A7670` | Secondary / caption text on cream |

### Theme Variables (applied via `data-theme`)

| Variable | Purpose |
|---|---|
| `--theme-accent` | Active theme accent color |
| `--theme-accent-hover` | Active theme accent hover |
| `--theme-surface` | Active theme surface color |
| `--theme-shadow` | Active theme shadow |
| `--theme-tilt-max` | Max polaroid tilt degrees (unitless, used in JS) |
| `--theme-develop-tint` | CSS filter for the photo develop animation |
| `--theme-border-color` | Subtle border color |

### Typography Scale

| Variable | Value | Usage |
|---|---|---|
| `--type-display-xl` | `clamp(3rem, 8vw, 4.5rem)` | Hero headlines |
| `--type-display-lg` | `clamp(2rem, 6vw, 3.25rem)` | Section heads |
| `--type-display-md` | `clamp(1.6rem, 4vw, 2.25rem)` | Component titles |
| `--type-body-lg` | `1.375rem` | Lead paragraph |
| `--type-ui-md` | `1rem` | UI body text |
| `--type-ui-sm` | `0.8125rem` | Labels, captions |
| `--type-ui-xs` | `0.6875rem` | Tags, badges, overlines |

### Fonts

| Variable | Font | Usage |
|---|---|---|
| `--font-display` | Cormorant Garamond | Emotional headlines, letter body |
| `--font-display-deva` | Noto Serif Devanagari | Hindi display fallback |
| `--font-ui` | DM Sans | All UI text, buttons, labels |
| `--font-ui-deva` | Noto Sans Devanagari | Hindi UI fallback |

### Motion — No linear timing anywhere

| Variable | Value | Usage |
|---|---|---|
| `--ease-default` | `cubic-bezier(0.25, 0.1, 0.25, 1)` | General transitions |
| `--ease-cinematic` | `cubic-bezier(0.16, 1, 0.3, 1)` | Envelope open, photo reveal |
| `--ease-out` | `cubic-bezier(0.0, 0.0, 0.2, 1)` | Slide-out, dismiss |

> **Rule**: `linear` is forbidden in all CSS transitions and animations, including the photo develop effect.
> The develop effect uses a rAF loop with a cubic easing approximation (not CSS `linear`).
> `prefers-reduced-motion` collapses all durations to `0.01ms`.

---

## 4. Component Catalogue (Phase 1)

11 components, each with a demo page at `/design-system/[slug]`.

| # | Slug | Component | Location | Description |
|---|---|---|---|---|
| 1 | `cinematic-button` | `CinematicButton` | `ui/` | Primary, ghost, text variants x 3 sizes |
| 2 | `reel-progress` | `ReelProgress` | `ui/` | 35mm film-strip progress. variant=film/builder |
| 3 | `theme-switcher` | `ThemeSwitcher` | `ui/` | 4-theme swatch selector |
| 4 | `envelope-reveal` | `EnvelopeReveal` | `film/` | Sealed envelope, 700ms cinematic open |
| 5 | `chapter-section` | `ChapterSection` | `film/` | Polaroid memory chapters, auto-advance |
| 6 | `polaroid-photo` | `PolaroidPhoto` | `film/` | Single polaroid with develop effect |
| 7 | `typewriter-letter` | `TypewriterLetter` | `film/` | Grapheme-correct typewriter reveal |
| 8 | `voice-note-player` | `VoiceNotePlayer` | `film/` | Waveform audio player |
| 9 | `confetti-finale` | `ConfettiFinale` | `film/` | Full-screen birthday finale + canvas confetti |
| 10 | `mobile-preview-frame` | `MobilePreviewFrame` | `studio/` | Phone shell for gift preview |
| 11 | `music-toggle` | `MusicToggle` | `film/` | Background music toggle with gentle pulse |

---

## 5. Gift Studio — Step Specifications (Phase 3)

### Layout

- **Desktop**: Left panel = guided creation steps; Right panel = live phone preview (`MobilePreviewFrame`).
- **Mobile**: Single-column steps; floating **"Preview gift"** button (bottom-right); tapping opens a bottom sheet with the `MobilePreviewFrame`.

### Step 1 — Who is this for?

Fields:
- Recipient name (text input, placeholder: "Their name")
- Relationship (text input, placeholder: "How do you know them? e.g. Maa, best friend, Bhai")
- Tone picker (radio group): **Romantic . Best Friend . Family . Funny**

Soft theme hints shown as a subtle label under each tone option (a hint, not a forced selection):

| Tone | Suggested Theme |
|---|---|
| Romantic | Rose Gold |
| Best Friend | Playful Polaroid |
| Family | Warm Letters |
| Funny | Playful Polaroid |

### Step 2 — A few memories

Three conversational text areas, **150 characters each**:

1. "What's one memory you both always laugh about?"
2. "What do you love most about them?"
3. "What do you want them to never forget?"

These feel like writing a letter, not filling a database form.
Show character count as `{n} left` below each field.

### Step 3 — Add your moments

- Drag-and-drop photo upload (photos appear as polaroids on a canvas)
- Reorder by dragging
- Optional caption per photo
- Optional voice-note recorder (Premium only)

### Step 4 — Choose the mood

Theme picker using `ThemeSwitcher`. Locked themes shown dimmed (Premium gate).

### Step 5 — Seal the gift

- AI-generated personalized letter (editable)
- Schedule delivery toggle
- Show name in link preview toggle
- CTA: "Seal and Publish"

### Progress indicator

Use `ReelProgress` with `variant="builder"`, 5 frames total.
Never use the words "upload", "form", "submit" in visible UI copy.

---

## 6. Public Film Page — /p/[slug] (Phase 4)

Scene sequence (driven by `ReelProgress` with `variant="film"`):

| Scene | Component | Notes |
|---|---|---|
| 0 | `EnvelopeReveal` | Sealed envelope + "Tap to open" |
| 1-N | `ChapterSection` + `PolaroidPhoto` | One chapter per photo group |
| N+1 | `VoiceNotePlayer` | Only if gift has voice note |
| N+2 | `TypewriterLetter` | Grapheme-aware, soft easing |
| N+3 | `ConfettiFinale` | Full-screen finale + share CTAs |

**Theme**: Read from gift data. Fallback: `warm-letters`. Do NOT use `prefers-color-scheme`.

**Music**: `MusicToggle` fixed bottom-right, muted by default. `src` is optional (undefined in Phase 1).

---

## 7. MusicToggle — Specification

- **Default state**: Muted (`defaultMuted={true}`)
- **Animation**: Gentle pulse when playing — `animation: musicPulse 2s var(--ease-default) infinite`
- **Keyframe**: Scale 1 to 1.08, box-shadow glow expand/contract. No linear timing.
- **Reduced motion**: Pulse disabled; icon is static.
- **Persistence**: `sessionStorage` key `music-enabled`
- **Accessibility**: `aria-label` switches between "Play background music" / "Mute background music". `aria-pressed` reflects state.
- **Audio**: `<audio loop preload="none">`. Volume 0.35. `src` can be undefined (silent in Phase 1).

---

## 8. Motion Rules (Global)

1. **No `linear` anywhere** — use CSS variable or `cubic-bezier()` for all timing functions.
2. Photo develop effect uses a rAF loop with cubic easing approximation — no CSS `linear`.
3. Envelope: 700ms cinematic open (`--ease-cinematic`).
4. Photos: fade/scale in one by one; develop over 2s with soft easing.
5. Letter: typewriter character-by-character with grapheme segmentation.
6. Confetti: canvas-based, finale scene only.
7. `prefers-reduced-motion: reduce`: all durations collapse to `0.01ms`.

---

## 9. Accessibility Baseline

- Every interactive element has a meaningful `aria-label` or visible label.
- Focus ring: `2px solid var(--theme-accent, var(--color-accent))` with `outline-offset: 3px`.
- Touch targets: minimum 44x44px.
- Color is never the only differentiator.
- Semantic HTML: `<button>`, `<nav>`, `<main>`, `<section>`, `<h1>`-`<h3>`.
- `lang="en"` on `<html>`; Devanagari content uses `lang="hi"`.

---

## 10. Responsive Strategy

- Mobile-first — 90% of recipients open on phone.
- Breakpoints: sm 640px, md 768px, lg 1024px, xl 1280px.
- Safe-area utilities: `.pt-safe`, `.pb-safe`, `.pl-safe`, `.pr-safe`.
- No horizontal overflow (`overflow-x: hidden` on body).

---

## 11. SEO

- One `<h1>` per page.
- Unique title and meta description per route (Next.js `metadata` export).
- OpenGraph: `type: "website"`, `siteName: "Birthday Film"`.
- Public gift pages: dynamic OG image with recipient name (Phase 4).

---

## 12. Performance Targets

- First Meaningful Paint < 2.5s on 4G.
- Images via `next/image` with `loading="lazy"` (except above-the-fold hero).
- Audio: `preload="none"` until user enables music.
- Fonts: `display: "swap"` via `next/font/google`.

---

## 13. Phase Completion Tracker

### Phase 1 — Design System

- [x] `tokens.css` — all tokens. Warm Letters accent `#B8894F`, Rose Gold `#B76E79`/`#FDF0F2`. All colours in CSS vars.
- [x] `themes.ts` — `DEFAULT_THEME = "warm-letters"`, tone-to-theme map, full THEMES record
- [x] `en.json` — all copy: correct Step 2 prompts, 4 tone labels
- [x] All 11 components built
- [x] Demo pages: `cinematic-button`, `reel-progress`, `theme-switcher`
- [ ] Demo pages: `music-toggle`, `envelope-reveal`, `chapter-section`, `polaroid-photo`, `typewriter-letter`, `voice-note-player`, `confetti-finale`, `mobile-preview-frame`

### Phase 2 — Landing Page (/)

- [ ] Replace default Next.js starter with cinematic landing
- [ ] No theme switcher; base brand colours only

### Phase 3 — Gift Studio (/create)

- [ ] 5-step wizard with `ReelProgress variant="builder"`
- [ ] Desktop: left steps + right live preview
- [ ] Mobile: bottom sheet + floating "Preview gift" button
- [ ] Step 1: tone picker with soft theme hints

### Phase 4 — Public Film Page (/p/[slug])

- [ ] Full scene sequence
- [ ] Theme from gift data, fallback `warm-letters`, no prefers-color-scheme
- [ ] `MusicToggle` fixed bottom-right, muted by default
