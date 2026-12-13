---
name: astro-implement
description: Implement a feature, page, component or change in THIS Astro project following its structure, conventions and best practices. Invoke as `/astro-implement <what to build>` (e.g. "/astro-implement a contact page with a form"). Use whenever adding or modifying anything in this codebase so the result stays consistent with the established stack and style.
argument-hint: what to implement (page, component, content collection, script, fix...)
---

# astro-implement

Implement whatever is described in the invocation **following this project's conventions**.
Do not introduce new patterns, libraries or styles when an existing one fits. When the request
is ambiguous about scope or behaviour, ask before building.

## Stack (do not deviate without being asked)

- **Astro** (latest stable) with TypeScript in `strict` mode (`astro/tsconfigs/strict`).
- **Tailwind CSS** via the `@tailwindcss/vite` plugin (no `tailwind.config.js`; theme lives in CSS).
- **astro-icon** for icons. Install the Iconify set you need (`npm i @iconify-json/<set>`) and use
  `<Icon name="set:icon" />`, or place local SVGs in `src/icons/`.
- **animejs** for animations (client-side only — see the anime.js section below).
- **Content Collections + Zod** for any structured/repeated content (`src/content.config.ts`).
- **@astrojs/node** adapter (standalone) for on-demand routes; **@astrojs/sitemap** for the sitemap.

## Rendering: choose static vs SSR per route

`astro.config.mjs` uses `output: "static"` (the `hybrid` output no longer exists), so **every
route is prerendered at build time by default**.
Decide per page:

- **Static (default):** content known at build time (landing, about, docs, blog posts). Do nothing —
  it is already static. Prefer this; it is faster and cheaper.
- **On-demand / SSR:** depends on the request (auth, form POST handling, per-request data, search).
  Add `export const prerender = false;` at the top of that page or endpoint. The node adapter serves it.

Never flip the whole project to `output: "server"` for one dynamic page — opt that single route out instead.

## Project structure (place files accordingly)

```
src/
├── components/
│   ├── cards/      # small repeated display units
│   ├── sections/   # larger page sections / modals
│   ├── ui/         # base primitives (Button, Modal, Tabs...)
│   └── pages/      # per-page composition components (PageName.astro)
├── content/        # JSON/MD content for collections
├── content.config.ts
├── layouts/        # BaseLayout and any specialised layouts
├── lib/            # framework-agnostic TS helpers (seo.ts, ...)
├── pages/          # routes (.astro / endpoints)
├── scripts/        # client-side TS, one module per domain (animations.ts, forms.ts,
│                   # nav.ts...). No main.ts catch-all: each component imports the
│                   # module it needs directly. If truly global bootstrapping is ever
│                   # needed (something that must run on every page, no exceptions),
│                   # it goes in a thin main.ts that only orchestrates — never feature logic.
└── styles/         # global.css (Tailwind import + theme tokens)
```

Conventions to mirror:
- Routes in `src/pages/` stay thin: import a `components/pages/*.astro` component and render it.
- Reuse `ui/` primitives instead of re-styling raw elements. Keep components small and focused.
- All pages render through `BaseLayout` so SEO/OG/JSON-LD stay centralised.

## Component anatomy (`.astro`)

- **Frontmatter (`---`)** is only for: imports, typed props, data fetching and small one-off
  transformations. No complex business logic there — anything reusable or testable (calculations,
  helpers, fetchers) lives in `src/lib/` as plain TS and is imported from the frontmatter.
- **`<script>`**: if the logic is intrinsic to the component (depends on its own DOM /
  data-attributes and is not reused elsewhere), keep it inline. Non-trivial client logic, or logic
  reused by more than one component, lives in a domain module under `src/scripts/` (e.g.
  `animations.ts`, `forms.ts`) — never centralised in a `main.ts` that imports everything. The
  component's `<script>` imports the specific module it needs directly:
  `import { fadeInOnScroll } from "../../scripts/animations";`
- **`<style>`** is scoped by default. Use `is:global` only when a style must reach the output of
  child components, and leave a comment explaining why the scoping is broken.
- **Passing frontmatter data to a client `<script>`**: use `data-*` attributes read with
  `getAttribute`, not `define:vars` — `define:vars` forces the script into inline mode, so it can
  no longer use imports/modules.

## Styling (Tailwind)

- `src/styles/global.css` is limited to `@import "tailwindcss";` + the `@theme` design tokens
  (colours, spacing, fonts) + the theme variables (`--bg-primary`, `--text-color`, ... — light
  default + `body.dark` overrides). No loose utility rules or accumulated `@apply` in there.
- Use standard Tailwind utilities whenever one exists; reach for arbitrary values (`[...]`) only
  for genuinely one-off cases.
- Reference theme CSS variables with Tailwind's parenthesis shorthand: `bg-(--bg-primary)`, not
  `bg-[var(--bg-primary)]`.
- When a utility is ambiguous about what the variable means (e.g. `text-` is colour *or* size),
  add the type hint: `text-(color:--my-var)` / `text-(length:--my-var)`.
- Class ordering is handled by `prettier-plugin-tailwindcss` — run the formatter.
- Add new tokens to `global.css` rather than hard-coding hex values in components.

### Visual style: pixel art on the original palette

The site uses a pixel-art look while keeping its original colours (dark greys `--bg-*`, orange `--accent*`,
`--chart-*`). Only `--ink` (`#1c1a1a`, one step darker than `--bg-tertiary`) was added for pixel outlines.

- **Typography:** `font-display` (Silkscreen) for headings, big numbers and small labels — uppercase, wide
  tracking (`tracking-[0.04em]`), never below 12px nor for running text. `font-pixel` (Pixelify Sans) for UI
  text: buttons, nav, chips, short labels. Paragraphs and dense data (tables, country names) stay in the
  default `font-sans`. Both fonts are self-hosted through the Astro Fonts API (`fonts` in
  `astro.config.mjs` + `<Font />` in `BaseLayout`): production CSP blocks third-party stylesheets and fonts.
- **Boxes, no radius:** never use `rounded-*`, blur, soft shadows or gradients (the only gradients allowed
  are the body dot grid and segment masks). Surfaces use the notched pixel border tokens:
  `shadow-px` (cards: 4px ink border + 8px hard drop), `shadow-px-sm` (chips, icon tiles, small controls),
  `shadow-px-btn` (buttons: stepped `--accent-pressed` staircase). Leave ≥ 12px around `shadow-px` boxes so
  the drop shadow is not clipped.
- **Interaction:** pressable boxes move into their shadow on hover — `hover:translate-1` plus the matching
  `*-pressed` shadow — with `duration-75 ease-px` (`steps(1)`). Focus is the global 4px `--accent` outline.
  Touch targets are at least 44px (`min-h-11`).
- **Icons:** `pixelarticons:*` only (drawn on a 12px grid). Render them at `size-3`, `size-6` or `size-12`
  so pixels stay whole. Raster pixel art (favicon, flags) gets `[image-rendering:pixelated]`.
- **Sprites:** decorative sprites are character maps in `src/lib/sprites.ts`, rendered with
  `ui/PixelSprite.astro` at an integer `scale`; they are `aria-hidden` and coloured with theme variables.
- **Charts:** quantised to whole blocks — `BarList` (segmented bars), `MonthlyBars` (stacked blocks) and the
  donut in `lib/charts.ts`, which is rasterised onto a cell grid instead of using arcs.
- **Motion:** anime.js animations use `steps(n)` so each frame moves 4px; looping CSS animations
  (`animate-px-bob`, `animate-px-blink`) are always gated with `motion-safe:`.

### Exception: launcher replicas

`src/components/launcher/` holds interactive 1:1 replicas of the real launcher apps (Windows WPF, Android
Compose), shown in the landing gallery. Inside them, fidelity to the real app wins over the site's pixel style:

- They use the apps' real rounded corners, typography (Segoe UI / Roboto) and icon sets (`lucide:*`, `mdi:*`,
  `simple-icons:*`, as in the apps' sources), not `pixelarticons` nor the pixel-box tokens.
- Colours come only from the `--lt-*` variables set by `themeStyle(theme, platform)` (`lib/launcherReplica.ts`),
  so the 10 launcher themes recolour everything; no hard-coded theme colours. A theme value that differs between
  apps is a `Record<LauncherPlatform, string>` (e.g. Cefireon's `primaryFgHover`); fixed app colours go in
  `FIXED_COLORS`.
- Buttons the web can't perform (play, download, folders, toggles…) only add `data-replica-demo`;
  `scripts/launcherReplica.ts` opens that platform's demo message box (`DesktopMessageBox` / `AndroidMessageBox`).
- Theme and language dropdowns are `<details data-replica-picker>`; sample install data (version, playtime,
  special type, help folder) lives in `REPLICA_INSTALLED` (`lib/launcherCatalog.ts`).
- UI strings live in the `launcherDesktop` / `launcherAndroid` collections, copied verbatim from the apps'
  translations; strings the apps themselves leave untranslated stay as literals.
- Sizes are design pixels in `em` over a `cqw`-scaled root, so a replica scales like a screenshot.
- Their outer frame (gallery border, Android bezel) still follows the pixel style.

## TypeScript

- `strict` mode is on (`astro/tsconfigs/strict`); no implicit `any`.
- Every `.astro` component that takes props defines an explicit `interface Props` in its frontmatter.
- Types shared across several components (not just one component's props) go in a dedicated types
  file in `src/lib/`, never duplicated per component.
- Prefer discriminated unions for component variants over several loose booleans:
  `{ kind: "link"; href: string } | { kind: "button"; onClickId: string }` instead of `isLink`/`isButton`.

## Animations (anime.js)

- anime.js is a DOM library: it runs **only** in client-side code — never import or call it in the
  frontmatter, which runs at build/server time with no DOM available.
- Reusable animations (fade-ins, stagger, scroll-triggered...) live in `src/scripts/animations.ts`,
  exported as functions (`fadeInOnScroll`, `staggerCards`...). Components import and call them from
  their own `<script>` — they are not registered in any central file.
- An animation that exists only for one specific component and is not reused can stay inline in
  that component's `<script>`, without going through `animations.ts`.
- Use the current ESM API: `import { animate, stagger } from "animejs";`. The legacy default-export
  `anime({...})` call is obsolete — never generate that style.
- Gate non-essential animations behind reduced-motion:
  ```ts
  const motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  ```
- animejs ships its own TS types: do **not** install `@types/animejs` (it targets the legacy API)
  or hand-type what the library already types.

## Content

When content is data-like or repeated, model it as a Content Collection: add JSON under `src/content/<name>/`,
define the collection with a Zod schema and a loader in `src/content.config.ts`, and read it with
`getCollection` / `getEntry`. Do not hard-code lists that belong in content.

**Page-level copy (title, description, heading, noindex, …) belongs in a `pages`
collection, not in the route's frontmatter.** One JSON per route at
`src/content/pages/<route>.json`, schema-validated by Zod; the page reads it with
`getEntry("pages", "<route>")` and passes the fields straight to `BaseLayout`.
This is the i18n swap point: when locales land, only the loader / schema need
to change — pages stay untouched. Data that is intrinsically structural (e.g.
a network diagram's layer / connection topology) can stay in the component that
uses it; only user-facing copy follows the rule above.

## SEO

Centralise structured data and site constants in `src/lib/seo.ts`. Page-level
SEO fields (`title`, `description`, `noindex`, …) come from the route's
`pages` collection entry — see the Content section. `ogImage` / `ogType` /
`jsonLd` are still passed per-page into `BaseLayout`. Keep canonical URLs and
Open Graph consistent.

## Code style (Prettier — already configured)

4-space indent, double quotes, semicolons, `printWidth` 120, `trailingComma: all`, `arrowParens: avoid`,
`endOfLine: lf`. Comments are concise and explain the *why*, not the *what* — match the surrounding code.

## Definition of done

1. Code follows the structure and conventions above.
2. `npm run format` — apply Prettier (CI runs `format:check`).
3. `npm run build` — must pass (CI builds and runs `npm audit --audit-level=high`).
4. Update `TODO.md` if you resolved or introduced a follow-up.
