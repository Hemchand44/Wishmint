# Birthday Film — PROGRESS

> Naye chat ya tool mein context dene ke liye ye file dikhao.
> Last updated: 2026-10-25

## Product

Premium, cinematic birthday gift. Sender ek private link banata hai, recipient ko ek chhoti "film" milti hai:
sealed envelope > tap to open > polaroid memory chapters > voice note > typewriter letter > finale (confetti) > save/share.

- Brand name abhi placeholder hai: "Birthday Film" (naam final karna baaki)
- Source of truth: `DESIGN_BRIEF.md` (project root) + UI/UX spec file
- Tone: emotional, intimate, premium, warm. No SaaS look, no emoji, no exclamation marks.

## Stack (decided)

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript + Tailwind |
| Fonts | Cormorant Garamond (display) + DM Sans (UI) + Devanagari fallbacks |
| Database | PostgreSQL on Neon + Prisma (Phase 3b) |
| Media | Cloudinary, direct browser upload with signed params (Phase 3b) |
| Payments | Razorpay, server-side signature verification (Phase 3b) |
| AI letter | LLM via route handler, key server-side only (Phase 3b) |
| Deploy | Vercel |
| Slugs | nanoid, unguessable, noindex |

## Key decisions

- Pricing (one-time, no subscription): Basic Rs 199, Premium Rs 499, Deluxe Rs 999. Sab values sirf `src/lib/config/pricing.ts` se.
- Voice note + AI letter: Premium aur Deluxe. Scheduled delivery: sirf Deluxe.
- Paywall sirf "Seal & Publish" pe. Build, edit, preview free. Locked feature visible rehta hai ("This is part of Premium"), error nahi.
- Default theme: Warm Letters (`DEFAULT_THEME`). Landing page theme-less (base brand look).
- Tone hint (soft, never auto-switch): Romantic = Rose Gold, Best Friend / Funny = Playful Polaroid, Family = Warm Letters.
- Accent: Rose Gold `#B76E79`. Warm Letters ka alag antique brass accent. Colours sirf CSS variables mein, no hard-coded hex.
- Envelope: tap to open only. Chapters: auto-advance ~6s + tap/swipe/arrows, hold = pause.
- Photos: sab polaroid-framed, "develop" effect, seeded tilt. Progress: slim film-strip, no thumbnails.
- Confetti: sirf finale pe, soft golden, 4s. Landing page pe kabhi nahi.
- Language: UI English only (i18n-ready, `en.json`), user content kisi bhi language mein (Hindi/Hinglish, `Intl.Segmenter`).
- OG image (`/p/[slug]`): spoiler-free (sealed envelope + "For [name]"), sender toggle se naam chhupa sakte hain.
- Accessibility: `prefers-reduced-motion` har jagah, 44px touch targets, keyboard support.

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Design system, 11 components, tokens, themes, config, mock gifts (Aarav, Maa) | Done |
| 2 | Landing page: hero, how it works, demo, pricing, final CTA, footer, metadata | Done |
| 3a | Gift Studio frontend (`/studio`), mock data, 5 steps, live preview, mobile sheet | Done (desktop + mobile checked) |
| 4 | Public film `/p/[slug]` story engine (`EnvelopeScene`, `LetterScene`, `MintsScene`, `MomentsScene`, `SongScene`, `VoiceScene`, `CandlesScene`, `FinaleScene`), `SceneDock`, `MusicToggle`, OG image | Done |
| 3b | Backend: Neon + Prisma, Cloudinary, AI letter, Razorpay | Done |
| 5 | Studio live story preview (`draftToFilmGift`), static audit, `STORY_SCENES.md` + `STORY_QA.md` | Done |

## How to add a story scene

1. Create `src/components/film/story/scenes/<Name>Scene.tsx` implementing `SceneProps` (`gift`, `active`, `next`, `prev`, `markDone`, `reducedMotion`, `mode`).
2. Register the scene in `src/components/film/story/sceneRegistry.ts` with `id`, `bg`, `displayName`, `isAvailable(gift)`, and a `dynamic(() => ..., { ssr: false })` import (keeps each scene in its own chunk).
3. Add all visible strings to `src/lib/messages/en.json` under `storyScenes`.
4. Respect `reducedMotion` and `@media (prefers-reduced-motion: reduce)`, pause/cleanup timers, observers, and audio when `active` is `false` or `mode === "preview"`, and provide a button alternative for every hold, drag, or microphone interaction.
5. Run `npx tsx scripts/check-story.ts`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

## Important files

- `src/lib/config/pricing.ts`, `themes.ts`: tiers, limits, themes
- `src/lib/messages/en.json`: saari visible copy
- `src/lib/studio/`: `draftTypes.ts`, `draftReducer.ts`, `DraftContext.tsx` (draft state + localStorage)
- `src/lib/mock/`: `gift-aarav.ts`, `gift-maa.ts`
- `src/components/film/`: EnvelopeReveal, ChapterSection, PolaroidPhoto, TypewriterLetter, VoiceNotePlayer, ConfettiFinale, MusicToggle
- `src/components/studio/`: StudioShell, Step1..Step5, PlanChip, LiveFilmPreview, MobilePreviewFrame
- `src/components/landing/`: Hero, HowItWorks, Demo, Pricing, Nav, Footer

## Known issues (baad mein)

- Lint errors resolved: All ESLint (`npm run lint`) and TypeScript (`npx tsc --noEmit`) checks now pass cleanly with 0 errors and 0 warnings.
- Step 3 mein photos aur voice note abhi sirf local (object URL). Refresh par chale jaate hain. Cloudinary ke baad save honge.
- AI letter abhi local sample template hai (3 memory answers jodke). Asli LLM call Phase 3b mein.
- "Seal & Publish" abhi sirf "Almost there" screen aur placeholder link dikhata hai. Payment aur real slug Phase 3b mein.
- Dev overlay ke console warnings (Sentry `ERR_BLOCKED_BY_CLIENT`, `[NR]`, `Email Scraper`) browser extensions ke hain, project ke nahi.

## Phase 4 plan (`/p/[slug]`)

1. Sealed envelope (recipient ka naam) > tap to open (700ms flap)
2. Film-strip progress, envelope scene pe hidden
3. Polaroid chapters: hybrid navigation, develop effect, memory pile, last polaroid thoda bada
4. Voice note scene (agar hai), skippable
5. Typewriter letter, grapheme-correct
6. Finale: "Happy Birthday [Name]", confetti (700ms baad), "Save this memory", "Create one for someone", "Celebrate again"
7. Music toggle (muted by default)
8. Spoiler-free OG image, `noindex, nofollow`
9. Pehle mock data (Aarav, Maa) se, database baad mein

## Working rules (quota bachane ke liye)

- Chhote tasks, naya chat har part ke baad.
- Antigravity ko browser testing mat karwao, khud test karo. Jo cheez fail ho wohi batao.
- Code yahan (Claude chat) likhwa ke paste kar sakte ho, Antigravity sirf wiring aur build errors ke liye.
- Har paste ke baad: `npx tsc --noEmit` aur `npx eslint src/components/<folder>`. Fir `git commit`.
- Verify karne ke liye `Select-String` use karo (untracked files bhi padhta hai), `git grep` nahi.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
npm run build        # "/" ke saamne "○ (Static)" aana chahiye
git add . && git commit -m "..."
```

## Phase 4 ke liye ye files chahiye honge (chat mein paste)

EnvelopeReveal, ChapterSection, VoiceNotePlayer, TypewriterLetter, ConfettiFinale, ReelProgress, MusicToggle, gift-aarav.ts, gift-maa.ts
