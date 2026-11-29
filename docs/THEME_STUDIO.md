# Theme Studio

Build one colour theme, preview it in light and dark, check readability, and export it for the stack you use. Everything runs in the browser; saved themes live in the browser's local storage.

## Inputs

| Setting | Options |
| --- | --- |
| Brand colour | 8 presets or any CSS colour (`#hex`, `rgb()`, `hsl()`, `oklch()`) |
| Neutral greys | Zinc, Slate, Stone, Gray (same values as Tailwind/shadcn) |
| Corner radius | 0, 0.25, 0.5, 0.75, 1 rem |
| Font | Geist, Inter, System |

**My themes:** save, switch, delete and start new themes. **Import** reads a primary colour (and radius) from pasted CSS variables, shadcn, Tailwind, Bootstrap SCSS/CSS or Flutter code.

## What it generates (`src/lib/theme-studio/palette.ts`)

- **Brand scale 50–950** in OKLCH, so steps look evenly spaced. Step 500 is your exact brand colour; lighter steps lose chroma gradually, and colours are kept inside sRGB.
- **Semantic colours for light and dark:** background, foreground, card, muted, muted-foreground, border, primary, primary-foreground, accent, accent-foreground, destructive, ring.
  - Light primary = the brand colour. Dark primary = step 400, so it reads on dark backgrounds.
  - Button text is white or near-black, whichever has more contrast.
- **Readability checks** (WCAG contrast) for button text and muted text in both modes: Pass (4.5:1), Large text only (3:1) or Fail.

## Exports (`src/lib/theme-studio/exporters.ts`)

| Target | File | Language | Notes |
| --- | --- | --- | --- |
| CSS variables | `theme.css` | CSS | `:root` + `.dark`, brand scale, radius, font |
| shadcn/ui | `globals.css` | CSS | `oklch()` values in shadcn's variable names, Tailwind v4 setup |
| Tailwind v4 | `app.css` | CSS | `@theme` brand scale + semantic colours via `@theme inline` → `bg-primary`, `bg-brand-500` |
| Tailwind v3 | `tailwind.config.js` | JavaScript + CSS | `darkMode: "class"`, brand scale, semantic colours from CSS variables |
| Bootstrap 5 (SCSS) | `_theme.scss` | SCSS | Recommended for Bootstrap: `$primary`, body/border colours, dark-mode variables (5.3+), radius, font, then `@import "bootstrap/scss/bootstrap"` |
| Bootstrap 5 (CSS) | `bootstrap-theme.css` | CSS | For the CDN build: `--bs-*` variables for light and `[data-bs-theme="dark"]`, plus `.btn-primary` / `.btn-outline-primary` overrides |
| SCSS variables | `_tokens.scss` | SCSS | Brand scale and `$theme-light` / `$theme-dark` maps |
| Design tokens | `tokens.json` | JSON | W3C design-tokens format (`$type`, `$value`) for Tokens Studio or Style Dictionary |
| Flutter | `app_theme.dart` | Dart | `ThemeData` light/dark with Material 3 `ColorScheme`, brand colours |
| SwiftUI | `Theme.swift` | Swift | Colours that switch with light/dark mode, brand scale, radius |
| Jetpack Compose | `Theme.kt` | Kotlin | `lightColorScheme` / `darkColorScheme` and an `AppTheme` composable |
| Android (XML) | `colors.xml` | XML | `res/values` and `res/values-night` resources |

Each export has a **Where** line explaining where the file goes, plus Copy and Download.

## Adding an export

Add an object to `EXPORTERS` with `id`, `label`, `group` (Web, Data or Mobile), `file`, `language`, `where` and a `build(theme)` function that returns the file text. The unit tests check that every exporter includes the brand colour.
