# Frontend React / TypeScript Profile

Apply whenever a repository has a React + Vite + TypeScript frontend (`web/`, `apps/web/`, etc.).

## 1. Core Stack & Strictness
- **TypeScript**: `strict: true`, `allowJs: false`, `noEmit: true`, `isolatedModules: true`, `erasableSyntaxOnly: true` (keeps files importable directly by Node 24 native TS stripping with zero loader). Never add `@ts-ignore` or `@ts-expect-error`.
  - **TypeScript 7+ gotcha**: `baseUrl` is removed — declare `"paths": { "@/*": ["./src/*"] }` directly.
  - **React 18 `@types`**: pin `@types/react@^18.3` (never 19); use `RefObject<T>`, not `RefObject<T | null>`.
  - **DOM checks**: narrow optional browser globals with `typeof window.AudioContext === "function"` and `typeof navigator.mediaDevices?.getUserMedia === "function"` (TS flags bare identifiers under strictness as always-truthy).
- **Formatting & Linting**: Biome (`@biomejs/biome`) with `lineWidth: 100`, `indentWidth: 2`. For Tailwind v4 CSS directives (`@theme inline`, `@custom-variant`, `@import "tailwindcss"`), set `css.parser.tailwindDirectives: true` in `biome.json`. Place `// biome-ignore` on the line **above** the flagged expression (trailing comments are flagged as unused suppressions).
- **CI gate**: wire `npm run typecheck` (`tsc --noEmit`) into both `just typecheck` and GitHub Actions alongside `npm run lint` and `npm run build`.

## 2. Tailwind CSS v4 & OKLCH Color Systems
- Replace `@tailwind` directives with `@import "tailwindcss";` and `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`.
- Always use `@theme inline { --color-x: var(--x); }` when tokens reference runtime CSS custom properties so `[data-theme="dark"]` cascades dynamically.
- Set `@layer base { *, ::after, ::before { border-color: var(--border); } }` so uncolored `border` utilities do not fall back to `currentColor`.
- Calibrate categorical chart palettes in **OKLCH equal-lightness** (`--cat-1..N`, `--cat-other`, `--on-cat`) verified in-gamut for sRGB, separate `--brand` from `--positive` by `>= 35°` hue for CVD safety, and derive interactive hover/soft states via `color-mix(in oklch, ...)` (never `hover:opacity-90`).
- Never delete `data-theme` when `theme === "system"`: always resolve and write explicit `data-theme="light" | "dark"` in anti-FOUC bootstrap + React effect so CSS rules never drift.

## 3. UI Component Architecture (Aceternity → shadcn → Base UI)
- **Accessible primitives (`@base-ui/react`)**: build owned shadcn-style wrappers under `src/components/ui/` (`components.json`, `style: "base-nova"`). Use Base UI `Dialog` (focus trap/restore, Escape, portal), `Popover` (Floating UI auto-flip/shift), `Select` (smart adapter if migrating legacy `<option>` callers; sentinel empty-string values), `Tabs`, `Tooltip`, `Switch`, `Menu`, `Progress`, and `AlertDialog`.
- **Icons**: use `lucide-react` (tree-shaken, uniform stroke) alongside bespoke SVG brand marks.
- **Motion (`motion/react`)**: wrap app root in `<LazyMotion features={domMax} strict>` (use `domMax`, NOT `domAnimation`, whenever `layoutId` shared-layout transitions are used). Update pointer-spotlight coordinates via DOM-ref CSS custom properties (zero React re-renders per `pointermove`), and always gate ambient animations with `motion-reduce:hidden` / `prefers-reduced-motion`.

## 4. Performance & Bundle Budgets
- Keep the initial entry chunk (`index-*.js`) under budget (e.g. `< 350 KB` raw) by lazy-loading secondary screens and splitting `manualChunks` (`react`, `ui-vendor` for `@base-ui`/`motion`/`lucide-react`, plus heavy lazy vendors like `clerk`, `xyflow`, `charts-vendor`).
- Verify built `dist/index.html` never preloads heavy lazy vendor chunks.
- In `npm --prefix web exec`, pass paths relative to repo root (or run `npx` inside `web/`).
