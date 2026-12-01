PROJECT: WishMint (wishmint.in). Next.js 16 App Router + TypeScript, React Compiler on, Tailwind, Prisma/Postgres (Neon), Cloudinary, Razorpay. Folder: birthday-film. Previous chat history is NOT available: read the files before editing.

WORKING RULES
- Do not open a browser, do not take screenshots, do not install packages unless the task says so.
- Surgical edits: change only the files under ALLOWED. Never rewrite, reformat or reorder code you were not asked to change. If a task needs a file that is not allowed, stop and name it.
- No Prisma schema change, no migration (never run prisma migrate), no API route change unless the task says so.
- Colours only through CSS variables from src/styles/tokens.css (the blush surface). No hard-coded white or black rgba except where the task allows it.
- React Compiler rules: no setState inside effects, no ref reads or writes during render, no Math.random or Date during render. Server and client must render identical HTML: put random or time-based values in effects.
- Motion: only transform and opacity, soft easing, no bounce. Every animation is disabled or replaced by an instant change under prefers-reduced-motion. Every drag, hold or microphone interaction MUST have a plain button alternative.
- Mobile first at 390px: touch targets at least 44px, no horizontal scroll, safe-area insets, 100dvh.
- Performance: images lazy with sizes; scenes loaded with next/dynamic; no new heavy library; nothing runs in a scene that is not active.
- Do NOT copy any third-party product's characters, names, copy or illustrations.
- Always finish with: npx tsc --noEmit ; npx eslint on the changed files ; npm run build (must pass) ; git diff --stat (only ALLOWED files). Then report briefly and stop.

IDENTITY: blush and cream surfaces with rose (#A85A64 family), a champagne-gold wax seal and a soft mint as a secondary accent. Playfair Display headings with rose italic emphasis, DM Sans for UI. Polaroid frames, film-strip details, wax seal, roses and small charms. Calm, warm, premium. Playful in touch, never in colour noise.