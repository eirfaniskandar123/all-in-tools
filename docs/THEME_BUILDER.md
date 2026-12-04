# Theme Builder

`/theme-builder` makes a personalised `ui.css`: the one theme file behind the [component library](UI_CSS.md). It replaced Theme Studio (`/theme-studio` redirects here permanently). The default `ui.css` at `/ui.css` works without it.

## Steps

1. **Start**: Bootstrap, a Bootstrap template (its CSS is read with `kit/template.ts`), Tailwind (sets the file to the Tailwind v4 version), your own CSS (`importTheme` finds a brand colour and corners), nothing yet, or open a `ui.css` (`readSettings`) or a Theme Studio `purpletab-theme.json` (`fromStudioTheme`). Five ready-made themes.
2. **Colours**: brand colour, a 50–950 scale per colour with contrast numbers (the exact colour is ringed at its nearest shade), other colours plus **your own colours** (see below), the **theme gradient** (from, an optional middle and to, by colour name and shade, and one of eight directions; `settings.gradient`), greys (gray, cool, warm, tinted), dark mode (follows `data-bs-theme`, also the device, or light only), readability checks with "Use a darker shade".
3. **Text**: font (every font is hosted in `public/vendor/fonts`, so the preview shows it, or **your own font**, see below), base size, heading weight.
4. **Shape**: look (Classic, Modern, Soft, Bold), corners, borders, shadows, spacing, and screen sizes for `sm:`–`xxl:` (match Bootstrap, match Tailwind, or custom).
5. **States and motion**: hover strength, focus ring (width, colour, gap), pressed, disabled, motion.
6. **Get file**: the utility groups to include (Bootstrap file only, with what each adds in KB; hover and focus need the colours; gradient building blocks), "Your project uses" Bootstrap or Tailwind v4 (`uiCss(settings, format)`), download or copy `ui.css`, the one `<link>` line or the two `@import` lines for `app.css`, the `ui.js` line (with its download and the paste-in version), whether the charts go in (`settings.charts`, both files, with its KB), whether the DataTables look goes in (`settings.datatables`, both files), open the library in this theme and framework, the file itself, and **Other frameworks** (the older exporters: Tailwind v4/v3, shadcn/ui, CSS, SCSS, tokens, Flutter, SwiftUI, Compose, Android), fed by `toThemeInput`.

The preview is one sandboxed `BootstrapFrame` showing a sample app page (`SAMPLE_SCREEN`) or every state at once (`STATES_SCREEN` with `forcedStatesCss`), in light or dark, at real phone, tablet and desktop widths (`DeviceFrame`), so `md:` and `lg:` switch exactly as on a device.

## Saving

Theme Builder is the only place that saves and lists themes: `localStorage` `purpletab:ui-themes`, as `{ id, settings, updatedAt }`. Theme Studio's old themes (`purpletab:themes`) are never changed: the builder lists them under "From Theme Studio" and opening one makes a copy. The theme picker shows when each theme last changed, so themes with the same name can be told apart.

The component library and the icon maker don't list saved themes. They show the default look, or one `ui.css` for the current tab (`sessionStorage` `purpletab:ui-shown-theme`, `{ settings, themeId?, on }`): a file opened with "Use my ui.css…", or the theme sent by Get file's "Open the component library in this theme" (`showInLibrary`, which keeps the theme id so its uploaded font files load).

Every setting is also saved in the downloaded file's header (`@settings {…}`), so opening the file later brings the theme back. Opening a file made with an older ui.css version says so: downloading it again gives the newest version with the same settings. The Components page's "Change it in Theme Builder first" opens a file here on the Colours step, in its own format (`takeThemeToOpen`). Opening a Tailwind `ui.css` (`readFlavour`) also switches the format back to Tailwind.

## Code

- `src/lib/ui-theme/builder.ts`: reading start files, readability, `darkerShade`, `toThemeInput`, the preview pages. Tested in `builder.test.ts`.
- `src/components/theme-builder/`: `useBuilder` (state, saving, Theme Studio import, the Color palette hand-off), `steps.tsx`, `ThemeBuilder.tsx`.
- `src/lib/ui-theme/from-palette.ts`: a theme's colours from a palette (see below). Tested in `from-palette.test.ts`.
- Browser tests: `e2e/theme-builder.spec.ts`, `e2e/pickers.spec.ts`.
- The site's dropdown and colour picker (used here, in the library, Icon maker and the image tools): `src/components/ui/select-menu.tsx` (`SelectMenu`: search, groups, colour dots, notes, tags, actions; `role=combobox` with a listbox, portalled to `<body>`) and `src/components/ui/colour-picker.tsx` (`ColourField`, `ColourButton`: shade square, hue bar, HEX/RGB/HSL, pick from screen where the browser has `EyeDropper`, theme / recently used (`purpletab:recent-colours`) / Tailwind swatches). Colour maths: `src/lib/colour-convert.ts`.

## Your own colours

"Add a colour" in the Colours step adds up to 11 named colours (`extraColors: [{ name, hex }]` in the settings). Each gets everything a built-in colour gets: the 50–950 scale, `-on` and `-text`, `ui-btn-{name}`, `ui-badge-…`, `ui-alert-…`, `ui-text-…` and every shade class, the Tailwind tokens (`bg-ui-{name}`, `text-ui-on-{name}` …), `color="{name}"` in Blade, a readability check, and a place in the Playground's colour list while that theme is showing.

- Names are lower-case letters, numbers and dashes (`accent`, `brand-2`). `colorNameProblem` refuses names that would clash: the built-in colours and every word ui.css already uses after `--ui-`, `--color-ui-` or a colour class (`RESERVED_COLOR_WORDS`; a test keeps the list complete), and endings every colour already gets (`-on`, `-text`, `-soft` …, or a shade number).
- `colorNames(s)` and `colorHex(s, name)` list and read every colour; the generator, readability checks and the Tailwind converter use them.
- The star button on a row (**Make … the main colour**) swaps it with the brand colour. A name made from the colour's hue (`blue`, `blue-2`) follows the colour; a name you chose stays.

## From Color palette

Color palette's **Open all in Theme Builder** sends every colour it found (`setThemeSeed`, in memory). `themeFromPalette` makes the brand colour the biggest clearly coloured one (`mainIndex`: not a white, grey or near-black background; the palette marks it **Main**) and every other colour one of your own colours, named after its hue with Tailwind's hue names (`hueName`: `violet`, `teal` …, or `paper`, `gray`, `ink` for neutrals; repeats get `-2`). Status colours keep their defaults. The new theme, "From my palette", opens on the Colours step.

## Your own font

"Upload a font" in the Text step takes .woff2, .woff, .ttf or .otf files (up to 8, 5 MB each). `readFontFiles` (`src/lib/ui-theme/font-files.ts`) checks each file's first bytes, so a renamed file that isn't a font is refused, makes the file name safe for CSS, and reads the weight, italic and "variable" from the name (Satoshi-BoldItalic.woff2); the family comes from the first file and can be renamed. Weights can be corrected per file.

- **Settings** keep only names: `font: "custom"` and `customFont: { family, faces: [{ file, weight, style, variable }] }`, checked by `cleanCustomFont` (plain characters only; anything off falls back to the default font).
- **ui.css** gets one `@font-face` per file at the top level (outside layers in the Tailwind file), loading `url("fonts/<file>")` relative to ui.css: `public/css/fonts` with Bootstrap, `resources/css/fonts` with Tailwind (Vite copies the files into the build). The CSS name is `ui-<family>`, so an uploaded "Inter" never replaces a page's own Inter.
- **The files** stay in this browser (IndexedDB, keyed by theme id, removed with the theme). The builder's preview, the text sizes sample and the component library's previews load them from there; the preview CSS leaves the `@font-face` rules out.
- **Get file** adds a step: where the files go, and "Download ui.css with the fonts (ZIP)".
- **Opened elsewhere**: a ui.css that names an uploaded font, opened where its files aren't, keeps the settings; the Text step says so and offers to add the same files again (names and weights are kept).
- Checked in a real Laravel app: Bootstrap (`/css/fonts/…` loads) and Tailwind with Vite (the build points to the copied files), with the page's own font unchanged.
