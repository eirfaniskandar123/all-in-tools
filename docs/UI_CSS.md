# ui.css

`ui.css` is the one theme file behind PurpleTab's component library. It holds `--ui-*` variables and `ui-` classes, nothing else, so adding it to a Bootstrap page changes nothing that is already there. Pages adopt `ui-` components one at a time.

- Default file: `/ui.css` (route: `src/app/ui.css/route.ts`). It loads no font and needs no setup.
- Generator: `src/lib/ui-theme/css.ts` (`uiCss(settings)`), settings in `settings.ts`, colour scales in `scale.ts`.
- Theme Builder (phase C) makes a personalised version of the same file.

## Install

```html
<link rel="stylesheet" href="{{ asset('css/bootstrap.min.css') }}">
<link rel="stylesheet" href="{{ asset('css/ui.css') }}">
```

## Settings inside the file

The first comment carries the settings as one line of JSON after `@settings`. `readSettings(css)` reads them back, so a ui.css can be opened again in Theme Builder. Every value goes through `cleanSettings`, which falls back to the default for anything unexpected (the file may have been edited by hand). Slashes in the JSON are written as `\/`, so a theme name can never end the comment.

## Dark mode

Components turn dark inside `data-bs-theme="dark"` or `data-theme="dark"`, the same switch Bootstrap uses, on `<html>` or on any part of the page. A light Bootstrap page stays light on a computer set to dark mode. The `dark` setting can also follow the device (`device`) or leave dark out (`off`).

Values that read other variables (the focus ring in the text colour, offset shadows) are declared in the light and dark blocks or on the component itself, so they follow a dark section of the page.

## Classes (phase A)

| Component | Classes |
| --- | --- |
| Button | `ui-btn` (solid), `ui-btn-soft`, `-outline`, `-ghost`, `-link`; colours `ui-btn-{primary, secondary, success, danger, warning, info}` and shades `ui-btn-primary-700`; sizes `ui-btn-sm`, `-md`, `-lg`; `ui-btn-icon`, `ui-btn-block`; `disabled`, `aria-disabled="true"`, `aria-busy="true"` |
| Responsive | `sm:`, `md:`, `lg:`, `xl:`, `xxl:` + `ui-btn-sm`, `-md`, `-lg`, `-block`, `-auto` (e.g. `md:ui-btn-lg`) |
| Card | `ui-card`, `ui-card-title`, `ui-card-text`, `ui-card-link` |
| Badge | `ui-badge` (soft), `ui-badge-solid`, `-outline`, `-dot`, colours and shades as buttons |
| Alert | `ui-alert`, colours `ui-alert-success` …, `ui-alert-body`, `ui-alert-title` |
| Form fields | `ui-field`, `ui-label`, `ui-input` (input, select, textarea), `ui-input-sm`, `-lg`, `ui-help`, `ui-error`; errors via `is-invalid` or `aria-invalid="true"` |
| Choices | `ui-check` (checkbox, radio), `ui-switch` |
| Progress | `ui-progress`, `ui-progress-bar`, colours |
| Icon, spinner | `ui-icon`, `ui-spinner` |
| Text | `ui-text-muted`, `ui-text-{colour}` |

More components (tables, tabs, menus, pop-ups, pagination, toasts …) arrive with the library pages in phase B.

## Variables

- Colours: `--ui-{colour}`, `--ui-{colour}-50` … `-950`, `--ui-{colour}-on` (text on the solid colour), `--ui-{colour}-text` (coloured text, light and dark).
- Light/dark: `--ui-bg`, `--ui-surface`, `--ui-text`, `--ui-muted`, `--ui-border`, `--ui-border-strong`, `--ui-field`, `--ui-shadow-sm`, `--ui-shadow`, `--ui-shadow-raised`.
- Text and shape: `--ui-font`, `--ui-text-base`, `--ui-head-weight`, `--ui-radius`, `--ui-radius-card`, `--ui-radius-badge`, `--ui-bw`, `--ui-h-sm/md/lg`, `--ui-fs-sm/md/lg`, `--ui-space`.
- States: `--ui-hover-mix`, `--ui-soft`, `--ui-soft-hover`, `--ui-ring-width`, `--ui-ring-gap`, `--ui-ring-color`, `--ui-press`, `--ui-disabled`.
- Motion: `--ui-fast`, `--ui-base`, `--ui-slow`, `--ui-ease`, `--ui-lift`, `--ui-enter`. All zero when the device asks for less motion.

## Tests

- `src/lib/ui-theme/ui-theme.test.ts`: every selector, custom property and keyframe is scoped to `ui-`; the CSS parses; settings survive the header; hostile names and values are cleaned; readable text shades; scales.
- `e2e/ui-css.spec.ts`: on a real Bootstrap 5.3 page, adding ui.css leaves every computed style of Bootstrap's own elements unchanged (light and dark); components follow `data-bs-theme`, not the device; link buttons keep their colour; focus ring; `md:` sizes.
