# Story Scenes Reference

The Birthday Film story engine (`src/components/film/story/StoryStage.tsx`) plays up to eight ordered scenes inside a mobile-first stage with a bottom progress dock (`SceneDock`). Optional scenes are omitted automatically via `isAvailable(gift)` in `src/components/film/story/sceneRegistry.ts` without changing the order.

## 1. Sealed (`envelope`) — `EnvelopeScene.tsx`
Presents the wax-sealed envelope with optional cover photo, floral clusters, and recipient name. Tapping the seal/envelope (or pressing Enter/Space) splits the wax seal, opens the flap in 700ms, drops 14 CSS rose petals, triggers a short mobile haptic pulse, and advances to the next available scene.
- **Required data**: Always available (`gift.recipientName`, optional `coverPhoto` / `coverPhotoDesktop` / `coverPhotoMobile`, `tone`).

## 2. Letter (`letter`) — `LetterScene.tsx`
Shows a mini open envelope at the base while the letter card rises smoothly (or immediately on tapping "Read the letter") and types out the sender's message grapheme-by-grapheme with `Intl.Segmenter` support for Devanagari. Includes a "Skip typing" button and marks the scene done once finished.
- **Required data**: Non-empty `gift.letter` (`gift.lang` selects font stack).

## 3. Wish mints (`mints`) — `MintsScene.tsx`
Displays the WishMint tin above a dish holding up to three wrapped mints. Unwrapping each mint rolls it into the collected row and opens a folded memory note modal ("Keep it" to dismiss); collecting all available mints marks the scene done.
- **Required data**: Non-empty `gift.memories` (`memory1`..`memory3`, trimmed).

## 4. Memory line (`moments`) — `MomentsScene.tsx`
Hangs polaroid prints from rows of string with champagne pegs, developing them row-by-row as the recipient scrolls vertically and letting wide rows scroll horizontally inside their own row track. Tapping any polaroid opens an accessible swipeable lightbox; viewing a photo or reaching the last row marks the scene done.
- **Required data**: Non-empty `gift.photos` array (`id`, `src`, `caption`, `tiltSeed`, optional `aspectRatio`).

## 5. Mixtape (`song`) — `SongScene.tsx`
Presents the sender's chosen soundtrack with the vintage cassette illustration, title, and artist. On the public page, tapping "Press play" mounts the YouTube or Spotify embed and pauses background/voice audio via `wishmint:audio-start`; in Studio preview mode, embeds and third-party network calls are disabled.
- **Required data**: `gift.song` with `url`, `canonicalUrl`, or `id`.

## 6. Voice (`voice`) — `VoiceScene.tsx`
Pairs the vintage vinyl turntable illustration with a paper voice-note card containing a 64px play/pause button, animated waveform bars, duration readout, and a "Skip to letter" link. Starting playback dispatches `wishmint:audio-start` so background music pauses automatically.
- **Required data**: `gift.hasVoiceNote === true` (and `gift.voiceSrc` / `gift.voiceDurationSeconds` when available).

## 7. Make a wish (`candles`) — `CandlesScene.tsx`
Dims the backdrop to `dusk` and presents a frosted two-tier cake with interactive candles. Recipients can blow into the local microphone (80–350Hz `AnalyserNode`, never recorded or sent, disabled in Studio preview), press and hold for 1.5s (pointer or Space key), tap "Blow out", or tap individual flames; extinguishing all candles cross-fades the backdrop to `blush` and shows "Wish made.".
- **Required data**: Always available.

## 8. Happy birthday (`finale`) — `FinaleScene.tsx`
Displays the two-line greeting ("Happy birthday," / Devanagari equivalent + italic recipient name), a quiet subline, and deterministic CSS rose petals and gold sparkles (re-playable via "Celebrate again"). Provides stacked 52px actions for "Save this memory" (1080×1920 keepsake PNG), "Watch again" (`restart()`), and "Create one for someone" (`/`).
- **Required data**: Always available (`gift.recipientName`, `gift.lang`).
