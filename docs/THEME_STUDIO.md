# Theme Studio

Build one theme, preview it on a real Bootstrap page, check readability, and take it into your project. For Laravel + Bootstrap it gives you a **kit**: the theme file plus your own component library (Blade components and a `/styleguide` page). For other stacks it exports theme code. Everything runs in the browser; saved themes live in local storage.

## Screens

The page has three tabs:

- **Style**: settings on the left (they scroll on their own on desktop), and on the right a panel that stays in view with five tabs:
  - **Preview**: a real Bootstrap 5.3 page (or your template's CSS) with the theme on top. Light and dark.
  - **Colours**: every colour with its hex (click to copy), where it came from (Bootstrap, template, changed, yours) and how readable text on it is. Pick a row to see its 50–950 shades; click a shade to copy it, or copy them all as CSS variables.
  - **Readability**: WCAG contrast for body, grey and link text in both modes and for text on every colour's button. "Fix text colours" moves body and grey text just far enough to reach 4.5 : 1.
  - **Template** (only with a template): what was read from the file and anything to check. A banner on the preview points here when there are warnings.
  - **Theme file**: the theme file for the chosen project, to copy or download.
- **Components**: every component in the kit, shown live in the theme being made, grouped. Each links to its page in the component library (opens in a new tab). Plain HTML projects see the snippet file names.
- **Use in your project**: download the kit, the file tree, numbered steps with the exact code to add (diff style), the rules for new pages, how to update the theme later, and answers to common problems.

**Your project** (top right) picks the kit: Laravel + Bootstrap (Vite), Laravel + Bootstrap (CDN), HTML + Bootstrap, or Other. Loading a template sets it to Laravel + your template's CSS.

## Settings (`src/components/theme-studio/StyleSettings.tsx`)

| Group | Options |
| --- | --- |
| Start from | Plain Bootstrap, or My Bootstrap template (upload, drop or paste the template's CSS, with help on which file to pick) |
| Colours | Main colour (presets, picker, any CSS colour); change any Bootstrap colour; add colours (name checked against Bootstrap's reserved names); reset to Bootstrap's or the template's value |
| Neutral greys | Zinc, Slate, Stone, Gray (plain Bootstrap only) |
| Corners | Sharp, Soft, Rounded, Pill, a 0–20px slider, or each part separately (buttons, fields, cards, badges; pill buttons and badges) |
| Borders and shadows | Border width, outline around cards, shadow on cards and pop-ups (each can stay as the template's) |
| Spacing | Compact, Default, Roomy (or the template's) |
| Look and feel | **Look**: Classic (Bootstrap as it comes), Modern (faint tinted borders, layered shadows, thin focus ring, tighter headings), Soft (rounder, borderless cards, filled fields, brand-tinted shadows), Bold (thick text-coloured borders, hard offset shadows, heavy headings). Picking a look also sets corners, borders, shadows and heading weight, which can still be changed. **Motion**: Off, Subtle or Lively, with switches for the button press, lifting clickable cards, and animating pop-ups, menus and messages. A template starts on Classic |
| Text | Figtree, Nunito, Inter, Geist, System, the template's font, or uploaded font files (weight read from the file name); base size 14–16px; heading weight |

## Kit (`src/lib/theme-studio/kit/`)

| File | What it does |
| --- | --- |
| `model.ts` | Settings types, defaults, `withKit` (upgrades older saved themes and checks colour names, hex values and the template path), radii, fonts |
| `template.ts` | Reads a template's CSS: `--bs-*` variables (with `!important` precedence), colours, corners, font, size, dark mode, colour themes, template parts, and notes about anything that would fight the theme. Nothing is evaluated |
| `css.ts` | `themeCss` (CSS for CDN, HTML and template projects) and `tokensScss` + `THEME_SCSS` (the Vite route: compiled with Bootstrap's own Sass) |
| `feel.ts` | Look and Motion: the settings sections and the rules they generate (also the Vite kit's `_look.scss`). Motion follows seven rules: it explains what happened, is fast (100–300ms), eases out, moves 2–8px, only animates transform, opacity and colour, reads one set of variables, and turns into fades only when a device asks for less motion |
| `readability.ts` | Contrast checks and "Fix text colours" |
| `components/` | The component library, one file per group (`core.ts` for the first ten, then `actions.ts`, `forms.ts`, `display.ts`, `feedback.ts`, `navigation.ts`, `layout.ts`). Each component has a category, options, examples (Blade, HTML, and Blade to run on /styleguide when the example needs real data), an optional real-page example and its Blade source |
| `styleguide.ts` | The page layout and login page layout (built per project, since they load the theme), the `/styleguide` page (Blade and HTML: side menu, search, colour classes to copy, every example with Copy) and `routes/purpletab.php`, which only opens when APP_ENV is `local` or `dev` (users can edit the list) |
| `guide.ts` | Steps, rules, FAQ and `PURPLETAB-INSTALL.md` for each project type |
| `kit.ts` | The kit's files at their project paths, the file tree, and `purpletab-theme.json` (export and import) |

Components only use Bootstrap classes and CSS variables, never colours or sizes, so they follow the theme and keep working when it changes. Only the theme file changes on an update.

Where the theme file goes:

| Project | Theme file |
| --- | --- |
| Vite | `resources/sass/purpletab/_tokens.scss` and `_look.scss` (+ `_theme.scss`, imported from `app.scss` instead of Bootstrap; it imports `_look.scss` last) |
| CDN | `public/css/purpletab-theme.css`, after the Bootstrap link |
| Template | `public/<template folder>/purpletab-theme.css`, after the template's CSS |
| HTML | `css/purpletab-theme.css`, plus `snippets/*.html` and `styleguide.html` |

## Preview

`BootstrapFrame.tsx` renders a sandboxed iframe. Menus, pop-ups, accordions and toasts in it are opened by Theme Studio's own page (`previewInteractions.ts`), which adds the same classes Bootstrap's JavaScript would, so the motion can be tried; a Reduce motion switch shows what devices that ask for less motion get. The frame runs no scripts (`sandbox="allow-same-origin"`). Its document links `/vendor/bootstrap/bootstrap.min.css` and `/vendor/fonts/fonts.css` (copied from npm packages by `npm run vendor`), or holds the template's CSS after `previewCss` removes outside `@import`s. The theme CSS is updated in place as settings change. Uploaded fonts are added with `FontFace` from memory; they are not saved, so after a reload the studio asks for them again.

## Other exports (`src/lib/theme-studio/exporters.ts`)

With **Other** selected, Use in your project shows the earlier exporters, built from the main colour, neutral greys, field corners and font:

| Target | File | Language | Notes |
| --- | --- | --- | --- |
| CSS variables | `theme.css` | CSS | `:root` + `.dark`, brand scale, radius, font |
| shadcn/ui | `globals.css` | CSS | `oklch()` values in shadcn's variable names, Tailwind v4 setup |
| Tailwind v4 | `app.css` | CSS | `@theme` brand scale + semantic colours via `@theme inline` |
| Tailwind v3 | `tailwind.config.js` | JavaScript + CSS | `darkMode: "class"`, brand scale, semantic colours from CSS variables |
| Bootstrap 5 (SCSS) | `_theme.scss` | SCSS | `$primary`, body/border colours, dark-mode variables, radius, font |
| Bootstrap 5 (CSS) | `bootstrap-theme.css` | CSS | `--bs-*` variables for light and dark, button overrides |
| SCSS variables | `_tokens.scss` | SCSS | Brand scale and `$theme-light` / `$theme-dark` maps |
| Design tokens | `tokens.json` | JSON | W3C design-tokens format |
| Flutter | `app_theme.dart` | Dart | `ThemeData` light/dark with Material 3 `ColorScheme` |
| SwiftUI | `Theme.swift` | Swift | Colours that switch with light/dark mode |
| Jetpack Compose | `Theme.kt` | Kotlin | `lightColorScheme` / `darkColorScheme` |
| Android (XML) | `colors.xml` | XML | `res/values` and `res/values-night` |

To add one, add an object to `EXPORTERS` with `id`, `label`, `group`, `file`, `language`, `where` and `build(theme)`.

## Component library (`/components`)

The full documentation of the kit's components lives on the website, not in Theme Studio:

- `/components` lists all 45 with a live preview each, grouped, with search.
- `/components/<id>` (one static page per component) has every example with **Preview / Blade / HTML** and Copy, the options table, a real-page example, the component file, and previous/next links.
- The previews use PurpleTab's starter theme, or any theme saved in Theme Studio in this browser (`Show in`, remembered per browser), in light or dark.
- The pages are in the sitemap and linked from the footer, Theme Studio and the install guide.

Code: `src/app/components/` and `src/components/component-library/` (`ExampleCard` and `LazyFrame` are shared with Theme Studio; previews only load when they scroll into view).

## Saving and importing

**My themes** saves, switches, deletes and starts themes (local storage, key `purpletab:themes`). Older saved themes are upgraded with `withKit`. **Import** accepts `purpletab-theme.json` from a kit (the full theme), or pasted CSS, SCSS, Tailwind, Bootstrap or Flutter code (main colour and corner size). A template's CSS and uploaded font files are never saved.

## Tests

- `src/lib/theme-studio/kit/kit.test.ts`: the template reader (with a made-up template in `fixtures/`), theme CSS parsed with PostCSS, a real Sass compile against Bootstrap in a Laravel-style `app.scss`, readability, kit files, components, JSON round trip and filtering of bad input.
- `e2e/theme-studio.spec.ts`: the preview follows settings, colours and readability tabs, template upload, kit ZIP contents, JSON round trip, code import and save, font upload, components, and the other exporters.
- The Blade components and style guide were also checked in a Laravel 13 app: every component renders, validation errors and old input (checkboxes, switches, radio groups, passwords never refilled), the error summary, flash messages and toasts, an unticked checkbox sending 0, pagination with a real paginator, nav links marking the current page, `/styleguide` opening in `dev` with every live example, and hidden in production. Phase 2 added: loading buttons, dropdown items that send POST/DELETE forms with a token, the confirm-delete form, sortable table headers (keeping other query values, dropping the page), the empty-table message, stat cards, avatars, details, list groups, accordion, timeline, progress bars, empty state, divider, side panel, and the login layout with validation errors.
