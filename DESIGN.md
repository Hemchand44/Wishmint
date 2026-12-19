---
name: WishMint Design System
description: Editorial warm-paper design system for WishMint — combining Oura-inspired cream-and-rose restraint with Vercel-grade hairline precision, whisper-soft layered elevation, and zero-clutter conversion clarity.
---

## Overview

WishMint pairs an intimate, warm-paper editorial aesthetic (`#FEF9F3` blush cream resting surface) with crisp structural hairline craft:
- **Canvas first:** Warm blush paper (`--color-bg: #FEF9F3` and `--color-bg-blush: #FDEEE7`) rather than stark white; elevated cards sit in pure warm ivory (`--color-surface: #FFFDFB`).
- **Editorial serif + clean UI sans:** `Playfair Display` (`--font-marketing`) / `Cormorant Garamond` (`--font-display`) for emotive headlines and quotes; `DM Sans` (`--font-ui`) for crisp readable prose, buttons, forms, and overlines.
- **Hairline + whisper elevation:** Cards separate from the canvas via `1px` warm rose-tinted hairlines (`--color-border: rgba(143, 70, 80, 0.16)`) plus a delicate top specular highlight (`inset 0 1px 0 rgba(255, 255, 255, 0.88)`) and multi-stop low-alpha warm shadow—never heavy black drops.
- **Decisive CTA discipline:** Pill-shaped dark espresso primary buttons (`--color-cta-bg: #413833`) carry main creation actions; rose-plum (`--color-accent: #A85A64` / `--color-accent-strong: #8F4650`) marks active focuses, step numbers, eyebrows, and highlights.

## Colors (`[data-surface="blush"]`)
- `--color-bg`: `#FEF9F3` (base warm canvas)
- `--color-bg-blush`: `#FDEEE7` (alternating blush band)
- `--color-surface`: `#FFFDFB` (elevated cards and inputs)
- `--color-ink-strong`: `#1F1612` (headlines and primary ink)
- `--color-text-dark`: `#2B2724` (body copy)
- `--color-muted`: `#6B5A57` (secondary captions and metadata, AA compliant on surface)
- `--color-accent`: `#A85A64` / `--color-accent-strong`: `#8F4650`
- `--color-border`: `rgba(143, 70, 80, 0.16)` / `--color-line`: `rgba(143, 70, 80, 0.14)`
- `--color-cta-bg`: `#413833` (`hover: #2B2420`) / `--color-cta-text`: `#FFF9F3`

## Film Mood Themes (`[data-theme="..."]`)
- `warm-letters` (`#B8894F` on `#F7F2EA`)
- `cinematic-noir` (`#8A9BAE` on `#E8E8E8`)
- `rose-gold` (`#B76E79` on `#FDF0F2`)
- `playful-polaroid` (`#E8A87C` on `#FFFDE7`)

## Typography, Spacing & Shapes
- **8px grid tokens:** `--space-1` (`4px`) through `--space-24` (`96px`).
- **Numeric consistency:** Prices (`₹49`, `₹99`), counts, and stats use `font-variant-numeric: lining-nums tabular-nums`.
- **Radius hierarchy:** `--radius-sm` (`8px`) for inputs/chips, `--radius-md` (`16px`) for compact cards, `--radius-lg` (`24px`) for editorial cards, `9999px` for primary marketing pills and circular icon buttons.
- **Accessibility & Motion:** High contrast text, `44px+` interactive targets where appropriate, crisp `2px` `--color-accent` focus rings, `@media (hover: hover)` hover states, and strict `prefers-reduced-motion` compliance.
