# Theme Builder

`/theme-builder` makes a personalised `ui.css`: the one theme file behind the [component library](UI_CSS.md). It replaced Theme Studio (`/theme-studio` redirects here permanently). The default `ui.css` at `/ui.css` works without it.

## Steps

1. **Start**: Bootstrap, a Bootstrap template (its CSS is read with `kit/template.ts`), Tailwind (sets the file to the Tailwind v4 version), your own CSS (`importTheme` finds a brand colour and corners), nothing yet, or open a `ui.css` (`readSettings`) or a Theme Studio `purpletab-theme.json` (`fromStudioTheme`). Five ready-made themes.
2. **Colours**: brand colour, a 50–950 scale per colour with contrast numbers (the exact colour is ringed at its nearest shade), other colours, greys (gray, cool, warm, tinted), dark mode (follows `data-bs-theme`, also the device, or light only), readability checks with "Use a darker shade".
3. **Text**: font (every font is hosted in `public/vendor/fonts`, so the preview shows it, or **your own font**, see below), base size, heading weight.
4. **Shape**: look (Classic, Modern, Soft, Bold), corners, borders, shadows, spacing, and screen sizes for `sm:`–`xxl:` (match Bootstrap, match Tailwind, or custom).
5. **States and motion**: hover strength, focus ring (width, colour, gap), pressed, disabled, motion.
6. **Get file**: "Your project uses" Bootstrap or Tailwind v4 (`uiCss(settings, format)`), download or copy `ui.css`, the one `<link>` line or the two `@import` lines for `app.css`, open the library in this theme and framework, the file itself, and **Other frameworks** (the older exporters: Tailwind v4/v3, shadcn/ui, CSS, SCSS, tokens, Flutter, SwiftUI, Compose, Android), fed by `toThemeInput`.

The preview is one sandboxed `BootstrapFrame` showing a sample app page (`SAMPLE_SCREEN`) or every state at once (`STATES_SCREEN` with `forcedStatesCss`), in light or dark, at real phone, tablet and desktop widths (`DeviceFrame`), so `md:` and `lg:` switch exactly as on a device.

## Saving

Themes are saved in `localStorage` under `purpletab:ui-themes` as `{ id, settings, updatedAt }`, the same list the component library reads, so a theme shows in the library straight away. Theme Studio's old themes (`purpletab:themes`) are never changed: the builder lists them under "From Theme Studio" and opening one makes a copy. The library also shows them as "(Theme Studio)".

Every setting is also saved in the downloaded file's header (`@settings {…}`), so opening the file later brings the theme back. Opening a Tailwind `ui.css` (`readFlavour`) also switches the format back to Tailwind.

## Code

- `src/lib/ui-theme/builder.ts`: reading start files, readability, `darkerShade`, `toThemeInput`, the preview pages. Tested in `builder.test.ts`.
- `src/components/theme-builder/`: `useBuilder` (state, saving, Theme Studio import, the Color palette tool's colour handoff), `steps.tsx`, `ThemeBuilder.tsx`.
- Browser tests: `e2e/theme-builder.spec.ts`.

## Your own font

"Upload a font" in the Text step takes .woff2, .woff, .ttf or .otf files (up to 8, 5 MB each). `readFontFiles` (`src/lib/ui-theme/font-files.ts`) checks each file's first bytes, so a renamed file that isn't a font is refused, makes the file name safe for CSS, and reads the weight, italic and "variable" from the name (Satoshi-BoldItalic.woff2); the family comes from the first file and can be renamed. Weights can be corrected per file.

- **Settings** keep only names: `font: "custom"` and `customFont: { family, faces: [{ file, weight, style, variable }] }`, checked by `cleanCustomFont` (plain characters only; anything off falls back to the default font).
- **ui.css** gets one `@font-face` per file at the top level (outside layers in the Tailwind file), loading `url("fonts/<file>")` relative to ui.css: `public/css/fonts` with Bootstrap, `resources/css/fonts` with Tailwind (Vite copies the files into the build). The CSS name is `ui-<family>`, so an uploaded "Inter" never replaces a page's own Inter.
- **The files** stay in this browser (IndexedDB, keyed by theme id, removed with the theme). The builder's preview, the text sizes sample and the component library's previews load them from there; the preview CSS leaves the `@font-face` rules out.
- **Get file** adds a step: where the files go, and "Download ui.css with the fonts (ZIP)".
- **Opened elsewhere**: a ui.css that names an uploaded font, opened where its files aren't, keeps the settings; the Text step says so and offers to add the same files again (names and weights are kept).
- Checked in a real Laravel app: Bootstrap (`/css/fonts/…` loads) and Tailwind with Vite (the build points to the copied files), with the page's own font unchanged.
