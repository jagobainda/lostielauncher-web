# Contributing to lostielauncher-web

Thanks for helping out. This guide covers how to set up the project, how the code is organised and what a change
needs before it can be merged.

The website lives at [lostielauncher.jagoba.dev](https://lostielauncher.jagoba.dev). The launcher apps themselves
live in [jagobainda/LostieLauncher](https://github.com/jagobainda/LostieLauncher): open issues about the apps there,
not here.

## Stack

Astro (static + per-route SSR) · Tailwind CSS 4 · TypeScript strict · astro-icon · animejs ·
Content Collections + Zod · `@astrojs/node` · `@astrojs/sitemap` · Prettier.

## Getting started

Requirements: Node.js 22 (the version CI uses) and npm.

```bash
npm install
npm run dev            # http://localhost:4321
```

| Script                 | What it does                                                 |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Dev server with hot reload.                                  |
| `npm run build`        | Production build into `dist/` (static pages + node server).  |
| `npm run preview`      | Serves the production build locally.                         |
| `npm test`             | Unit tests with `node:test` (`tests/**/*.test.ts`), no deps. |
| `npm run format`       | Formats the whole repo with Prettier.                        |
| `npm run format:check` | Checks formatting without writing (what CI runs).            |

No environment variables or secrets are needed. The build fetches public data at build time: the game catalogue,
the home feed, release versions and the download / user stats from `ericlostie-launcher.jagoba.dev` and
`cdn.jagoba.dev`. Every fetch fails soft (it returns `null` and the section degrades), so a failed request
does not break the build.

## How the site is organised

```
src/
├── components/
│   ├── cards/      # small repeated display units
│   ├── launcher/   # interactive replicas of the launcher apps (desktop/, android/)
│   ├── pages/      # per-page composition (LandingPage, DashboardPage, NotFoundPage)
│   ├── sections/   # larger page sections (Hero, ScreenshotGallery, InstallSteps…)
│   └── ui/         # base primitives (Button, Tabs, charts, switchers…)
├── content/        # JSON copy for the content collections
│   ├── launcher/   # replica UI strings, per platform and locale
│   └── pages/      # page copy, per locale
├── content.config.ts  # collections + Zod schemas
├── layouts/        # BaseLayout (SEO, Open Graph, JSON-LD, fonts)
├── lib/            # framework-agnostic TS: fetchers, calculations, types, SEO
├── pages/          # routes, kept thin
├── scripts/        # client-side TS, one module per domain
└── styles/         # global.css: Tailwind import + theme tokens
tests/              # node:test unit tests for src/lib
```

Some things worth knowing before you dive in:

- **Locales.** The site ships in Spanish (default, no prefix), English, French and Portuguese (`/en/`, `/fr/`,
  `/pt/`). Any new user-facing text needs all four translations.
- **Platforms.** The landing switches between Windows and Android. Platform-specific copy is a
  `{ Desktop, Android }` pair in the content schema.
- **Rendering.** Everything is prerendered by default. Only routes that depend on the request opt out with
  `export const prerender = false;` (today, `/dashboard`). Never switch the whole project to `output: "server"`.
- **Launcher replicas.** `src/components/launcher/` holds 1:1 interactive copies of the real apps. Inside them,
  fidelity to the app wins over the site's pixel style. Deliberate differences from the apps are recorded in
  [`.agents/decisions/`](.agents/decisions/).

## Conventions

The full, authoritative set of conventions is in the project skill
[`.claude/skills/astro-implement/SKILL.md`](.claude/skills/astro-implement/SKILL.md). If you work with Claude
Code, run `/astro-implement <what to build>` and it will follow them for you. The short version:

### Code

- Routes in `src/pages/` only import and render a `components/pages/*.astro` component.
- Frontmatter is for imports, typed props and data fetching. Reusable or testable logic goes in `src/lib/` as plain
  TypeScript, with a test in `tests/` when it has behaviour worth checking.
- Client logic that is reused or non-trivial goes in a domain module under `src/scripts/`; there is no `main.ts`
  catch-all. Pass data to scripts with `data-*` attributes, not `define:vars`.
- Every component with props declares `interface Props`. Shared types live in `src/lib/types.ts`. Prefer
  discriminated unions over sets of booleans.
- anime.js runs only on the client, with the ESM API (`import { animate } from "animejs"`), and non-essential
  motion respects `prefers-reduced-motion`.
- Repeated or data-like content is a Content Collection with a Zod schema; page copy (title, description,
  headings…) lives in `src/content/pages/`, not in the route.

### Visual style

The site is pixel art on its original palette (dark greys, orange accent):

- Headings in `font-display` (Silkscreen), UI text in `font-pixel` (Pixelify Sans), paragraphs in the default sans.
- No `rounded-*`, blur, soft shadows or gradients. Boxes use the `shadow-px`, `shadow-px-sm` and `shadow-px-btn`
  tokens.
- Icons from `pixelarticons:*` only, at `size-3`, `size-6` or `size-12`.
- Colours come from the theme variables in `global.css`; add a token rather than hard-coding a hex value.
- Fonts are self-hosted through the Astro Fonts API, because the production CSP blocks third-party fonts and
  stylesheets. Do not add external font or stylesheet links.

The launcher replicas are the exception: they use the apps' own fonts, rounded corners, icon sets and the `--lt-*`
theme variables. See the skill for details.

### Formatting

Prettier is configured in `.prettierrc.json` (4 spaces, double quotes, semicolons, 120 columns) with the Astro and
Tailwind plugins, which also sort Tailwind classes. Run `npm run format` before committing. Comments explain the
_why_, not the _what_.

## Branches, commits and pull requests

1. Branch off `main` with a conventional prefix: `feat/`, `fix/`, `docs/`, `chore/`, `refactor/`, `perf/`,
   `test/`, `ci/`.
2. Write commits in [Conventional Commits](https://www.conventionalcommits.org/) style, e.g.
   `feat(gallery): add Android screenshots` or `fix(fonts): self-host pixel fonts`.
3. Open a pull request against `main`. Describe what changed and why; add a screenshot for any visual change.

### Before you open the pull request

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] `npm run format:check` passes.
- [ ] New user-facing text exists in the four locales.
- [ ] Visual changes checked in both platforms (Windows / Android) and at mobile and desktop widths.
- [ ] `TODO.md` updated if you resolved or introduced a follow-up.

CI (GitHub Actions) runs tests and the build, a Prettier check and `npm audit --audit-level=high` on every pull
request to `main` and `dev`. All three must be green.

## Dependencies

Dependabot opens weekly update PRs for npm packages and GitHub Actions, with minor and patch updates grouped into
one PR. Do not add a new dependency when an existing one covers the need; if you must, explain why in the PR.

## Pending work

Known follow-ups are listed in [`TODO.md`](TODO.md). They are a good place to start.
