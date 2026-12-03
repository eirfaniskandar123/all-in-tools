# Icons

`/icons` has every [Lucide](https://lucide.dev) icon (ISC licence) to copy, and an icon maker. It is phase E of the redesign.

## Library

- **Search** matches the name, Lucide's older names (`trash-2` finds `trash`), everyday words that aren't in Lucide's tags (`delete` → trash, `edit` → pencil, `home` → house; `SYNONYMS` in `src/lib/icons/library.ts`), Lucide's tags and its categories. Every word must match; the best match comes first.
- **Categories** are Lucide's own (45), shown as chips.
- **Size** (16, 20, 24, 32), **line** (1–2.5) and **colour** (text, brand, muted) change the grid and the code. They're remembered in `localStorage` (`purpletab:icons`), with the code format.
- **Copy** as:
  - **HTML**: `<svg class="ui-icon">`, for pages with ui.css. ui.css makes icons 1.25em, so sizes other than 20px go in a `style` (a style beats the class; `width` and `height` attributes don't).
  - **Blade**: `<x-pt.icon name="…" size="…" stroke="…" />`, plus the icon's file (`resources/views/icons/{name}.blade.php`, only the shapes) and, the first time, the `x-pt.icon` component.
  - **Tailwind**: `size-5 shrink-0 text-ui-primary-text`, with the Tailwind ui.css tokens.
  - **SVG file**.
- **In a button**: the icon in three ui.css buttons (before the text, after it, icon only with a label), previewed in the component library's current theme, with the code for Blade, HTML or Tailwind (via `tw()` from the Tailwind converter).
- **Download** SVG, or PNG (256px, in the chosen colour).
- `/icons#name` opens an icon; `#maker` opens the maker.
- **Phones**: details open in a sheet from the bottom. It's rendered on `body` (a portal), because the page's entrance animation leaves a transform that would pin `position: fixed` to the page instead of the screen.

## Icon maker

An icon on a background shape (none, circle, rounded, squircle, square) in a solid, soft or gradient colour, with presets (App icon, Feature, Badge, Plain), icon size and line, and colours from the default look or your ui.css (brand colour and its 800 shade; the ui.css is kept for this tab, like the component library's). It shows 16–64px on light and dark, so small sizes can be checked. Export SVG, PNG at 32–512px, or copy the SVG. **Open it in Icon Refactor** hands a 512px PNG to Icon Refactor (in memory, `setHandoff`) for favicons and app icons. Settings are remembered (`purpletab:icon-maker`).

`makerSvg` (`src/lib/icons/maker.ts`) builds one SVG; PNG is that SVG drawn on a canvas. Colours must be `#rrggbb`, so nothing else reaches the markup.

## Data

`public/lucide/lucide-<version>.json` (about 155 KB gzipped, loaded only on this page, cached for a year because the name has the version) holds `[name, shapes, tags, categories, older names]` for each icon. `scripts/gen-icon-library.mjs` builds it from Lucide's source at the same version as `lucide-react`:

```sh
curl -L https://codeload.github.com/lucide-icons/lucide/tar.gz/refs/tags/1.82.0 | tar -xz
node scripts/gen-icon-library.mjs lucide-1.82.0
```

It resolves Lucide's `$extends:` categories and tags, refuses anything but plain shapes with plain attributes, copies Lucide's licence to `public/lucide/LICENSE.txt`, and writes `src/lib/icons/meta.ts` (version, count, categories).

The component library's own examples still use the small `src/lib/ui-theme/icon-data.ts` (`scripts/gen-ui-icons.mjs`), so its pages don't load the whole set.

## Tests

- `src/lib/icons/icons.test.ts`: the data matches `meta.ts` and `lucide-react`'s version; every icon is only plain shapes; every icon the component library uses exists (by name or older name) with the same drawing; search; the code in each format; the maker's SVG, presets and colour checks.
- `e2e/icons.spec.ts`: search, copy, remembered choices, downloads (SVG, PNG), categories, the maker's presets and PNG size, the hand-over to Icon Refactor, and the phone sheet.
