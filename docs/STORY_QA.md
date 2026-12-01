# Story Film Manual QA Checklist

Run through this checklist on both mobile (`390×844`) and desktop (`1440×900`) before shipping changes to `/p/[slug]` or `/studio`.

## 1. Gift Variants
- **Minimal gift** (name + no letter, no memories, no photos, no song, no voice):
  - Plays `envelope` → `candles` → `finale` (`1/3`..`3/3`).
  - No empty/broken scenes appear in `SceneDock`.
- **Full gift** (all 8 scenes populated):
  - Plays `envelope` → `letter` → `mints` → `moments` → `song` → `voice` → `candles` → `finale` (`1/8`..`8/8`).
  - Keepsake PNG downloads cleanly from `finale` (`1080×1920`, no private URL leaked).
- **Hindi gift** (Devanagari recipient name and letter):
  - Letter types cleanly without splitting matras/conjuncts (`Intl.Segmenter`).
  - Finale renders `"जन्मदिन मुबारक हो,"` with Devanagari font stack.
- **Scheduled locked gift** (`scheduledFor` in future IST date):
  - Renders `LockedGift` ("This gift opens on {date}") with no spoiler scenes mounted.
- **Expired gift** (`expiresAt` in the past or unsealed):
  - Renders 404 / expired fallback state cleanly.

## 2. Network & Motion Conditions
- **Slow 4G** (Chrome DevTools throttling):
  - Envelope renders immediately; scene chunks load progressively without blocking tap.
  - Images (`MintsScene`, `MomentsScene`, `SongScene`, `VoiceScene`) load lazily without layout shift.
- **Reduced motion ON** (`prefers-reduced-motion: reduce`):
  - Envelope cross-fades immediately with no petals or seal split.
  - Letter appears risen and fully typed; mints unwrap instantly; photos do not sway; flames do not flicker; finale shows static glow only.

## 3. Mobile Browsers (iPhone Safari & Android Chrome)
- **Candles microphone**: Permission prompt appears only after tapping "Use the microphone" on public `/p/[slug]` (never on load, never in `/studio` preview). Denied permission falls back calmly to "Hold" and "Blow out".
- **Haptics (`navigator.vibrate`)**: Fires subtly on envelope open (touch devices) and wish completion on Android Chrome without throwing on iPhone Safari.
- **Media & embeds**: YouTube/Spotify iframe mounts only after tapping "Press play" in `SongScene`, pauses `MusicToggle` and `VoiceScene`, and plays within mobile viewport bounds.
- **Scroll & containment**: `MomentsScene` scrolls vertically inside the stage while only wide hanging photo rows scroll horizontally; `SceneDock` and `MusicToggle` stay anchored inside the stage.

## 4. Accessibility
- **Screen reader basics** (VoiceOver / TalkBack):
  - `SceneDock` announces `"<Scene name>, X of Y"` via live region on scene change.
  - Every `<img>` / `<Image>` has meaningful `alt` (or `alt=""` + `aria-hidden="true"` when decorative).
  - Candle buttons announce `"Candle N (lit/extinguished)"`; lightbox and mint note dialogs use `role="dialog"` and `aria-modal="true"`.
- **Keyboard-only navigation**:
  - Tab through dock buttons, scene controls, and modal actions with visible focus.
  - `Enter` / `Space` opens envelope; `Space` hold blows candles; `Escape` closes mint note and photo lightbox and restores focus to the trigger element.
  - Typing `Space`, `Enter`, `ArrowLeft`, or `ArrowRight` in `/studio` inputs does not trigger preview scenes.
