import { buildScale } from "../palette";
import { fixedText } from "./readability";
import {
  BOOTSTRAP_COLORS,
  DENSITY,
  SHADOWS,
  fontInfo,
  ink,
  isTemplate,
  plainSurfaces,
  radii,
  rem,
  rgbTriplet,
  type StudioTheme,
} from "./model";

const FONT_FORMAT: Record<string, string> = { woff2: "woff2", woff: "woff", ttf: "truetype", otf: "opentype" };
export const fontFormat = (file: string) => FONT_FORMAT[file.split(".").pop()!.toLowerCase()] ?? "woff2";

/** @font-face rules for uploaded font files. base = the URL folder they are served from. */
export function fontFaces(t: StudioTheme, base = "/fonts/") {
  const f = t.kit.customFont;
  if (!f || t.kit.fontSource !== "upload") return "";
  return f.faces
    .map((x) => `@font-face{font-family:'${f.family}';src:url('${base}${x.file}') format('${fontFormat(x.file)}');font-weight:${x.weight};font-style:${x.style};font-display:swap}`)
    .join("\n");
}

/** A CSS rule, one declaration per line. Lines starting with "/*" are comments; "" is a blank line. */
function rule(selector: string, lines: (string | false | null | undefined)[], opts: { alignValues?: boolean } = {}) {
  let list = lines.filter((l): l is string => typeof l === "string").map((l) => l.replace(/;\s+\/\*/, "; /*").replace(/:\s+/, ": "));
  const isDecl = (l: string) => /^--?[\w-]+:\s/.test(l) || /^[a-z-]+:\s/.test(l);
  if (opts.alignValues) {
    const w = Math.max(...list.filter(isDecl).map((l) => l.indexOf(":")));
    list = list.map((l) => (isDecl(l) ? l.replace(/^([^:]+):\s/, (_, p: string) => `${p}: ${" ".repeat(w - p.length)}`) : l));
  }
  // Line up the short comments after declarations.
  const withNote = list.filter((l) => isDecl(l) && /; \/\*/.test(l));
  const cw = Math.min(44, Math.max(0, ...withNote.map((l) => l.indexOf("; /*") + 1)));
  list = list.map((l) => (isDecl(l) && /; \/\*/.test(l) ? l.replace(/; \/\*/, `;${" ".repeat(Math.max(1, cw - l.indexOf("; /*")))}/*`) : l));
  return `${selector} {\n${list.map((l) => (l ? `  ${l}` : "")).join("\n")}\n}`;
}

/** A section heading in the theme file. */
function heading(title: string, ...notes: string[]) {
  const top = `/* ${title} `.padEnd(76, "-");
  return notes.length ? `${top}\n${notes.map((n) => `   ${n}`).join("\n")} */` : `${top} */`;
}

/** Mixes a colour variable with another colour, so it follows the variable when it changes. */
const cmix = (name: string, pct: number, other: string) => `color-mix(in srgb, var(--bs-${name}) ${pct}%, ${other})`;
const see = (name: string, opacity: string) => `color-mix(in srgb, var(--bs-${name}) calc(var(${opacity}, 1) * 100%), transparent)`;

/** The classes Bootstrap makes for each colour, built from the colour variables in section 1. */
function colourRules(k: string) {
  const on = `var(--pt-on-${k})`;
  const hov = cmix(k, 88, "#000");
  const act = cmix(k, 80, "#000");
  return [
    rule(`.btn-${k}`, [
      `--bs-btn-color: ${on};`,
      `--bs-btn-bg: var(--bs-${k});`,
      `--bs-btn-border-color: var(--bs-${k});`,
      `--bs-btn-hover-color: ${on};`,
      `--bs-btn-hover-bg: ${hov};`,
      `--bs-btn-hover-border-color: ${hov};`,
      `--bs-btn-active-color: ${on};`,
      `--bs-btn-active-bg: ${act};`,
      `--bs-btn-active-border-color: ${act};`,
      `--bs-btn-disabled-color: ${on};`,
      `--bs-btn-disabled-bg: var(--bs-${k});`,
      `--bs-btn-disabled-border-color: var(--bs-${k});`,
      `--bs-btn-focus-shadow-rgb: var(--bs-${k}-rgb);`,
    ]),
    rule(`.btn-outline-${k}`, [
      `--bs-btn-color: var(--bs-${k});`,
      `--bs-btn-border-color: var(--bs-${k});`,
      `--bs-btn-hover-color: ${on};`,
      `--bs-btn-hover-bg: var(--bs-${k});`,
      `--bs-btn-hover-border-color: var(--bs-${k});`,
      `--bs-btn-active-color: ${on};`,
      `--bs-btn-active-bg: var(--bs-${k});`,
      `--bs-btn-active-border-color: var(--bs-${k});`,
      `--bs-btn-focus-shadow-rgb: var(--bs-${k}-rgb);`,
    ]),
    rule(`.text-bg-${k}`, [`color: ${on} !important;`, `background-color: ${see(k, "--bs-bg-opacity")} !important;`]),
    rule(`.text-${k}`, [`color: ${see(k, "--bs-text-opacity")} !important;`]),
    rule(`.bg-${k}`, [`background-color: ${see(k, "--bs-bg-opacity")} !important;`]),
    rule(`.border-${k}`, [`border-color: ${see(k, "--bs-border-opacity")} !important;`]),
    rule(`.link-${k}`, [`color: ${see(k, "--bs-link-opacity")} !important;`]),
    rule(`.alert-${k}`, [
      `--bs-alert-color: var(--bs-${k}-text-emphasis);`,
      `--bs-alert-bg: var(--bs-${k}-bg-subtle);`,
      `--bs-alert-border-color: var(--bs-${k}-border-subtle);`,
      `--bs-alert-link-color: var(--bs-${k}-text-emphasis);`,
    ]),
  ].join("\n");
}

const px = (n: number) => `${n}px`;

/**
 * The theme as plain CSS, loaded after Bootstrap's CSS (CDN projects and plain HTML)
 * or after a template's own CSS. preview = for the in-page preview (uploaded fonts come from memory instead).
 *
 * Laid out for people who open it: every setting is a named variable in the sections at the top, with a
 * comment. The rules after "Generated" only read those variables, so changing a value by hand works.
 */
export function themeCss(t: StudioTheme, opts: { preview?: boolean; fontBase?: string } = {}) {
  const k = t.kit;
  const tpl = isTemplate(t);
  const sc = buildScale(t.brand);
  const R = radii(k);
  const f = fontInfo(t);
  const D = k.density === "template" ? null : DENSITY[k.density];
  const B = typeof k.border === "number" ? k.border : null;
  const SH = k.shadow === "template" ? null : SHADOWS[k.shadow];
  const darkPrimary = sc["400"];
  const surf = plainSurfaces(t);
  const fix = k.fixText ? fixedText(t) : null;
  const imp = tpl ? " !important" : "";
  const name = t.name.replace(/\*\//g, "").replace(/[\r\n]+/g, " ");
  const file = tpl ? k.tpl!.file.replace(/\*\//g, "") : "";

  const out: string[] = [];
  out.push(`/* ==========================================================================
   PurpleTab theme: ${name}
   Load this file after ${tpl ? `your template's ${file}` : "Bootstrap's CSS"}, so it wins.

   How to change it
   - The easy way: in Theme Studio choose Import, pick purpletab-theme.json
     from your project, change what you need and download this file again.
   - By hand: change the values in the numbered sections. Everything after
     "Generated" reads those values, so you never need to edit it.
   ========================================================================== */`);

  if (!opts.preview) {
    const faces = fontFaces(t, opts.fontBase);
    const cf = k.customFont;
    if (faces && cf)
      out.push(
        "",
        heading("Your font files", "They are in the fonts folder that came with the kit."),
        ...cf.faces.map((x) =>
          rule("@font-face", [`font-family: '${cf.family}';`, `src: url('${opts.fontBase ?? "/fonts/"}${x.file}') format('${fontFormat(x.file)}');`, `font-weight: ${x.weight};`, `font-style: ${x.style};`, "font-display: swap;"]),
        ),
      );
  }

  // ---- 1. Colours ----
  const colours: string[] = [];
  for (const c of k.palette) {
    colours.push(
      ...(colours.length ? [""] : []),
      `/* ${c.name}${c.custom ? " (your own colour)" : ""} */`,
      `--bs-${c.name}: ${c.hex};`,
      `--bs-${c.name}-rgb: ${rgbTriplet(c.hex)};`,
      `--pt-on-${c.name}: ${ink(c.hex)};`,
    );
  }
  out.push(
    "",
    heading(
      "1. Colours",
      "Each colour has three lines:",
      "  --bs-NAME       the colour.",
      "  --bs-NAME-rgb   the same colour as red, green, blue. Bootstrap needs this",
      "                  form to make see-through versions (bg-opacity-50, focus",
      "                  rings, and soft backgrounds in many templates).",
      "  --pt-on-NAME    the text colour on top of it (buttons, badges).",
      "If you change a colour by hand, change its -rgb line to match.",
    ),
    rule(":root,\n[data-bs-theme=\"light\"]", colours, { alignValues: true }),
  );

  // ---- 2. Page colours (plain Bootstrap only: a template keeps its own) ----
  let n = 2;
  if (!tpl) {
    out.push(
      "",
      heading(`${n++}. Page colours`, "Backgrounds, text, borders and links in light mode. Dark mode is further down."),
      rule(":root,\n[data-bs-theme=\"light\"]", [
        `--bs-body-bg: ${surf.light.bg};               /* page background */`,
        `--bs-body-bg-rgb: ${rgbTriplet(surf.light.bg)};`,
        `--bs-body-color: ${fix ? fix.light.text : surf.light.text};            /* text */`,
        `--bs-body-color-rgb: ${rgbTriplet(fix ? fix.light.text : surf.light.text)};`,
        `--bs-secondary-color: ${fix ? fix.light.muted : surf.light.muted};       /* grey text */`,
        `--bs-secondary-bg: ${surf.light.secondaryBg};`,
        `--bs-tertiary-bg: ${surf.light.tertiary};          /* navbar, table stripes */`,
        `--bs-tertiary-bg-rgb: ${rgbTriplet(surf.light.tertiary)};`,
        `--bs-border-color: ${surf.light.border};`,
        `--pt-card-bg: ${surf.light.card};              /* cards and pop-ups */`,
        `--bs-link-color: ${sc["600"]};`,
        `--bs-link-color-rgb: ${rgbTriplet(sc["600"])};`,
        `--bs-link-hover-color: ${sc["700"]};`,
        `--bs-link-hover-color-rgb: ${rgbTriplet(sc["700"])};`,
      ]),
    );
  } else if (fix) {
    out.push(
      "",
      heading(`${n++}. Text colours`, "Your template's text was hard to read, so it is a little darker here."),
      rule(":root,\n[data-bs-theme=\"light\"]", [
        `--bs-body-color: ${fix.light.text}${imp};`,
        `--bs-body-color-rgb: ${rgbTriplet(fix.light.text)}${imp};`,
        `--bs-secondary-color: ${fix.light.muted}${imp};`,
      ]),
    );
  }

  // ---- Text ----
  out.push(
    "",
    heading(`${n++}. Text`),
    rule(":root,\n[data-bs-theme=\"light\"]", [
      `--bs-font-sans-serif: ${f.css};`,
      `--bs-body-font-family: ${f.css};`,
      `--bs-body-font-size: ${rem(k.size)};          /* ${k.size}px */`,
      `--pt-heading-weight: ${k.weight};`,
    ]),
  );

  // ---- Corners ----
  out.push(
    "",
    heading(`${n++}. Corners`, "In px. 50rem makes a pill shape."),
    rule(":root,\n[data-bs-theme=\"light\"]", [
      `--pt-radius-button: ${R.buttonPill ? "50rem" : px(R.button)};`,
      `--pt-radius-field: ${px(R.input)};        /* inputs, selects, alerts */`,
      `--pt-radius-card: ${px(R.card)};         /* cards and pop-ups */`,
      `--pt-radius-badge: ${R.badgePill ? "50rem" : px(R.badge)};`,
    ]),
  );

  // ---- Borders and shadows ----
  const bs: string[] = [];
  if (B != null) bs.push(`--pt-border-width: ${px(B)};`);
  if (k.cardOutline !== null) bs.push(`--pt-card-border-width: ${k.cardOutline ? (B != null ? "var(--pt-border-width)" : "1px") : "0px"};  /* 0px = no outline around cards */`);
  if (SH) bs.push(`--pt-shadow: ${SH[0]};`, `--pt-shadow-pop: ${SH[1]};  /* pop-ups */`);
  if (bs.length) out.push("", heading(`${n++}. Borders and shadows`), rule(":root,\n[data-bs-theme=\"light\"]", bs));

  // ---- Spacing ----
  if (D)
    out.push(
      "",
      heading(`${n++}. Spacing`, "Padding inside buttons, fields and cards, in px."),
      rule(":root,\n[data-bs-theme=\"light\"]", [
        `--pt-button-padding-y: ${px(D.by)};`,
        `--pt-button-padding-x: ${px(D.bx)};`,
        `--pt-field-padding-y: ${px(D.iy)};`,
        `--pt-field-padding-x: ${px(D.ix)};`,
        `--pt-card-padding-y: ${px(D.cy)};`,
        `--pt-card-padding-x: ${px(D.cx)};`,
      ]),
    );

  // ---- Dark mode ----
  const dark: string[] = [
    `/* primary is lighter in dark mode, so it stays readable on dark backgrounds */`,
    `--bs-primary: ${darkPrimary};`,
    `--bs-primary-rgb: ${rgbTriplet(darkPrimary)};`,
    `--pt-on-primary: ${ink(darkPrimary)};`,
  ];
  if (!tpl)
    dark.push(
      "",
      `--bs-body-bg: ${surf.dark.bg};`,
      `--bs-body-bg-rgb: ${rgbTriplet(surf.dark.bg)};`,
      `--bs-body-color: ${fix ? fix.dark.text : surf.dark.text};`,
      `--bs-body-color-rgb: ${rgbTriplet(fix ? fix.dark.text : surf.dark.text)};`,
      `--bs-emphasis-color: #ffffff;`,
      `--bs-secondary-color: ${fix ? fix.dark.muted : surf.dark.muted};`,
      `--bs-secondary-bg: ${surf.dark.secondaryBg};`,
      `--bs-tertiary-bg: ${surf.dark.tertiary};`,
      `--bs-tertiary-bg-rgb: ${rgbTriplet(surf.dark.tertiary)};`,
      `--bs-border-color: ${surf.dark.border};`,
      `--pt-card-bg: ${surf.dark.card};`,
      `--bs-link-color: ${sc["300"]};`,
      `--bs-link-color-rgb: ${rgbTriplet(sc["300"])};`,
      `--bs-link-hover-color: ${sc["200"]};`,
      `--bs-link-hover-color-rgb: ${rgbTriplet(sc["200"])};`,
    );
  else if (fix) dark.push("", `--bs-body-color: ${fix.dark.text}${imp};`, `--bs-body-color-rgb: ${rgbTriplet(fix.dark.text)}${imp};`, `--bs-secondary-color: ${fix.dark.muted}${imp};`);
  if (SH) dark.push("", `--pt-shadow: ${k.shadow === "none" ? "none" : "0 1px 2px rgba(0, 0, 0, .4), 0 2px 8px rgba(0, 0, 0, .3)"};`, `--pt-shadow-pop: ${k.shadow === "none" ? "none" : "0 24px 48px -12px rgba(0, 0, 0, .6)"};`);
  out.push("", heading(`${n++}. Dark mode`, 'Used when the page has data-bs-theme="dark". Anything not set here stays as in light mode.'), rule('[data-bs-theme="dark"]', dark));

  // ================= Generated =================
  out.push(
    "",
    `/* ==========================================================================
   Generated: everything below reads the values above. You don't need to
   edit it. Change the sections above instead.
   ========================================================================== */`,
  );

  out.push(
    "",
    heading("Soft versions of each colour", "Used by alerts, subtle backgrounds (bg-primary-subtle) and borders."),
    rule(":root,\n[data-bs-theme=\"light\"]", k.palette.flatMap((c) => [`--bs-${c.name}-text-emphasis: ${cmix(c.name, 45, "#000")};`, `--bs-${c.name}-bg-subtle: ${cmix(c.name, 16, "#fff")};`, `--bs-${c.name}-border-subtle: ${cmix(c.name, 38, "#fff")};`])),
    rule('[data-bs-theme="dark"]', k.palette.flatMap((c) => [`--bs-${c.name}-text-emphasis: ${cmix(c.name, 60, "#fff")};`, `--bs-${c.name}-bg-subtle: ${cmix(c.name, 18, "var(--bs-body-bg)")};`, `--bs-${c.name}-border-subtle: ${cmix(c.name, 45, "var(--bs-body-bg)")};`])),
  );

  out.push(
    "",
    heading("Bootstrap's own settings, from the sections above"),
    rule(":root,\n[data-bs-theme]", [
      `--bs-focus-ring-color: color-mix(in srgb, var(--bs-primary) 25%, transparent);`,
      `--pt-focus-border: ${cmix("primary", 55, "#fff")};`,
      `--bs-form-invalid-color: var(--bs-danger);`,
      `--bs-form-invalid-border-color: var(--bs-danger);`,
      B != null && `--bs-border-width: var(--pt-border-width);`,
      `--bs-border-radius: var(--pt-radius-field);`,
      `--bs-border-radius-sm: max(0px, calc(var(--pt-radius-field) - 2px));`,
      `--bs-border-radius-lg: var(--pt-radius-card);`,
    ]),
  );
  if (tpl) out.push(rule("body", [`font-family: var(--bs-body-font-family)${k.tpl!.bodyFontImportant ? " !important" : ""};`]));
  out.push(rule("h1, h2, h3, h4, h5, h6,\n.h1, .h2, .h3, .h4, .h5, .h6", ["font-weight: var(--pt-heading-weight);"]));

  out.push(
    "",
    heading("Buttons"),
    rule(".btn", [
      "--bs-btn-border-radius: var(--pt-radius-button);",
      D && "--bs-btn-padding-y: var(--pt-button-padding-y);",
      D && "--bs-btn-padding-x: var(--pt-button-padding-x);",
      B != null && "--bs-btn-border-width: var(--pt-border-width);",
      "--bs-btn-font-weight: 500;",
    ]),
    rule(".btn-sm", [
      "--bs-btn-border-radius: max(0px, calc(var(--pt-radius-button) - 2px));",
      D && "--bs-btn-padding-y: max(2px, calc(var(--pt-button-padding-y) - 2px));",
      D && "--bs-btn-padding-x: calc(var(--pt-button-padding-x) - 4px);",
    ]),
    rule(".btn-lg", [
      "--bs-btn-border-radius: calc(var(--pt-radius-button) + 2px);",
      D && "--bs-btn-padding-y: calc(var(--pt-button-padding-y) + 3px);",
      D && "--bs-btn-padding-x: calc(var(--pt-button-padding-x) + 6px);",
    ]),
  );

  out.push("", heading("Colour classes", "btn-, btn-outline-, text-bg-, text-, bg-, border-, link- and alert- for every colour in section 1."));
  for (const c of k.palette) out.push(`/* ${c.name} */`, colourRules(c.name));

  out.push(
    "",
    heading("Fields"),
    rule(".form-control,\n.form-select", [
      "border-radius: var(--pt-radius-field);",
      D && "padding-top: var(--pt-field-padding-y);",
      D && "padding-bottom: var(--pt-field-padding-y);",
      D && "padding-left: var(--pt-field-padding-x);",
      B != null && "border-width: var(--pt-border-width);",
    ]),
    D ? rule(".form-control", ["padding-right: var(--pt-field-padding-x);"]) : "",
    rule(".form-control:focus,\n.form-select:focus,\n.form-check-input:focus", ["border-color: var(--pt-focus-border);", "box-shadow: 0 0 0 .25rem var(--bs-focus-ring-color);"]),
    rule(".form-check-input:checked", ["background-color: var(--bs-primary);", "border-color: var(--bs-primary);"]),
  );

  out.push(
    "",
    heading("Cards, badges, alerts and pop-ups"),
    rule(".card", [
      "--bs-card-border-radius: var(--pt-radius-card);",
      `--bs-card-inner-border-radius: max(0px, calc(var(--pt-radius-card) - ${B != null ? "var(--pt-border-width)" : "1px"}));`,
      D && "--bs-card-spacer-y: var(--pt-card-padding-y);",
      D && "--bs-card-spacer-x: var(--pt-card-padding-x);",
      D && "--bs-card-cap-padding-y: calc(var(--pt-card-padding-y) * .75);",
      D && "--bs-card-cap-padding-x: var(--pt-card-padding-x);",
      k.cardOutline !== null && "--bs-card-border-width: var(--pt-card-border-width);",
      k.cardOutline === true && "--bs-card-border-color: var(--bs-border-color);",
      !tpl && "--bs-card-bg: var(--pt-card-bg);",
      SH && "--bs-card-box-shadow: var(--pt-shadow);",
      SH && "box-shadow: var(--pt-shadow);",
    ]),
    !tpl ? rule(".card-header", [`border-bottom: ${B != null ? "var(--pt-border-width)" : "1px"} solid var(--bs-border-color);`]) : "",
    !tpl ? rule(".card .table", ["--bs-table-bg: transparent;"]) : "",
    D ? rule(".card .table > :not(caption) > * > *", ["padding-left: var(--pt-card-padding-x);", "padding-right: var(--pt-card-padding-x);"]) : "",
    rule(".badge", ["--bs-badge-border-radius: var(--pt-radius-badge);", "--bs-badge-font-weight: 600;"]),
    rule(".alert", ["--bs-alert-border-radius: var(--pt-radius-field);"]),
    rule(".modal", [
      "--bs-modal-border-radius: var(--pt-radius-card);",
      `--bs-modal-inner-border-radius: max(0px, calc(var(--pt-radius-card) - ${B != null ? "var(--pt-border-width)" : "1px"}));`,
      !tpl && "--bs-modal-bg: var(--pt-card-bg);",
    ]),
    SH ? rule(".modal-content", ["box-shadow: var(--pt-shadow-pop);"]) : "",
  );

  out.push(
    "",
    heading("Parts with Bootstrap's blue built in", "Bootstrap's CSS file writes its own blue into these, so they follow your primary colour here."),
    rule(".pagination", [
      "--bs-pagination-active-bg: var(--bs-primary);",
      "--bs-pagination-active-border-color: var(--bs-primary);",
      "--bs-pagination-active-color: var(--pt-on-primary);",
      "--bs-pagination-focus-box-shadow: 0 0 0 .25rem var(--bs-focus-ring-color);",
      "--bs-pagination-border-radius: var(--pt-radius-field);",
    ]),
    rule(".nav-pills", ["--bs-nav-pills-link-active-bg: var(--bs-primary);", "--bs-nav-pills-link-active-color: var(--pt-on-primary);", "--bs-nav-pills-border-radius: var(--pt-radius-field);"]),
    rule(".progress,\n.progress-stacked", ["--bs-progress-bar-bg: var(--bs-primary);", "--bs-progress-bar-color: var(--pt-on-primary);"]),
    rule(".list-group", ["--bs-list-group-active-bg: var(--bs-primary);", "--bs-list-group-active-border-color: var(--bs-primary);", "--bs-list-group-active-color: var(--pt-on-primary);"]),
    rule(".dropdown-menu", ["--bs-dropdown-link-active-bg: var(--bs-primary);", "--bs-dropdown-link-active-color: var(--pt-on-primary);"]),
    // Each browser's slider thumb needs its own rule: one unknown selector would drop the whole rule.
    rule(".form-range::-webkit-slider-thumb", ["background-color: var(--bs-primary);"]),
    rule(".form-range::-moz-range-thumb", ["background-color: var(--bs-primary);"]),
    rule(".form-range::-webkit-slider-thumb:active", [`background-color: ${cmix("primary", 35, "#fff")};`]),
    rule(".form-range::-moz-range-thumb:active", [`background-color: ${cmix("primary", 35, "#fff")};`]),
    rule(".form-range:focus::-webkit-slider-thumb", ["box-shadow: 0 0 0 1px var(--bs-body-bg), 0 0 0 .25rem var(--bs-focus-ring-color);"]),
    rule(".form-range:focus::-moz-range-thumb", ["box-shadow: 0 0 0 1px var(--bs-body-bg), 0 0 0 .25rem var(--bs-focus-ring-color);"]),
  );

  out.push("", heading("Extra parts for the kit's components", "Tooltip, avatar, timeline and thin progress bar. Bootstrap has no class for these."), EXTRAS_CSS);

  return `${out.filter((s, i, a) => s !== "" || a[i - 1] !== "").join("\n")}\n`;
}

/**
 * The look of the kit's components that Bootstrap has no class for.
 * Plain CSS with only theme variables, so it works in the CSS and the SCSS theme files.
 */
export const EXTRAS_CSS = `/* Tooltip (x-ui.tooltip): shown on hover and keyboard focus, without JavaScript. */
.pt-tooltip {
  position: relative;
  display: inline-block;
}
.pt-tooltip::after {
  content: attr(data-pt-tooltip);
  position: absolute;
  left: 50%;
  bottom: calc(100% + .5rem);
  z-index: 1080;
  padding: .25rem .5rem;
  border-radius: var(--bs-border-radius-sm);
  background: var(--bs-emphasis-color);
  color: var(--bs-body-bg);
  font-size: .75rem;
  line-height: 1.4;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, .25rem);
  transition: opacity .15s, transform .15s;
}
.pt-tooltip[data-pt-placement="bottom"]::after {
  top: calc(100% + .5rem);
  bottom: auto;
  transform: translate(-50%, -.25rem);
}
.pt-tooltip:hover::after,
.pt-tooltip:focus-within::after {
  opacity: 1;
  transform: translate(-50%, 0);
}
@media (prefers-reduced-motion: reduce) {
  .pt-tooltip::after {
    transition: none;
  }
}

/* Avatar (x-ui.avatar): a circle with a picture or initials. */
.pt-avatar {
  --pt-avatar-size: 2.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--pt-avatar-size);
  height: var(--pt-avatar-size);
  border-radius: 50%;
  font-size: calc(var(--pt-avatar-size) * .4);
  font-weight: 600;
  line-height: 1;
  overflow: hidden;
}
.pt-avatar-sm {
  --pt-avatar-size: 2rem;
}
.pt-avatar-lg {
  --pt-avatar-size: 3.5rem;
}

/* Timeline (x-ui.timeline): a line on the left with a dot for each event. */
.pt-timeline {
  list-style: none;
  margin: 0 0 0 .375rem;
  padding: 0 0 0 1.25rem;
  border-left: var(--bs-border-width) solid var(--bs-border-color);
}
.pt-timeline > li {
  position: relative;
  padding-bottom: 1.25rem;
}
.pt-timeline > li:last-child {
  padding-bottom: 0;
}
.pt-timeline-dot {
  position: absolute;
  top: .3rem;
  left: calc(-1.25rem - .375rem - var(--bs-border-width) / 2);
  width: .75rem;
  height: .75rem;
  border-radius: 50%;
  box-shadow: 0 0 0 .25rem var(--bs-body-bg);
}

/* Thin progress bar (x-ui.progress size="sm"). */
.pt-progress-sm {
  --bs-progress-height: .5rem;
}`;

const pad = (s: string, n: number) => s + " ".repeat(Math.max(1, n - s.length));

/** resources/sass/purpletab/_tokens.scss: the only file that changes when the theme changes. */
export function tokensScss(t: StudioTheme) {
  const k = t.kit;
  const sc = buildScale(t.brand);
  const R = radii(k);
  const D = k.density === "template" ? DENSITY.default : DENSITY[k.density];
  const sh = k.shadow === "template" ? SHADOWS.subtle : SHADOWS[k.shadow];
  const f = fontInfo(t);
  const surf = plainSurfaces(t);
  const fix = k.fixText ? fixedText(t) : null;
  const bw = typeof k.border === "number" ? k.border : 1;
  const L: string[] = [];
  L.push(
    "// ==========================================================================",
    `// PurpleTab theme: ${t.name.replace(/[\r\n]+/g, " ")}`,
    "// This is the only file that changes when you edit your theme.",
    "//",
    "// How to change it",
    "// - The easy way: in Theme Studio choose Import, pick purpletab-theme.json",
    "//   from your project, change what you need and download this file again.",
    "// - By hand: change a value here, then run npm run dev (or npm run build).",
    "//   Bootstrap is built from these values, so every class follows them.",
    "//   Each colour is written once: Sass makes the -rgb and soft versions.",
    "// ==========================================================================",
  );
  L.push("", "// Colours. Bootstrap's own 8 are always here; Bootstrap's default is noted.");
  for (const c of k.palette.filter((x) => !x.custom)) L.push(pad(`$${c.name}: ${c.hex};`, 30) + (c.hex === BOOTSTRAP_COLORS[c.name] ? "// Bootstrap default" : ""));
  const extra = k.palette.filter((x) => x.custom);
  L.push("", "// Your own colours. _theme.scss adds them to Bootstrap, so btn-…, text-…, bg-… and alert-… work for them too.");
  if (extra.length) {
    L.push("$pt-extra-colors: (");
    extra.forEach((c, i) => L.push(`  "${c.name}": ${c.hex}${i < extra.length - 1 ? "," : ""}`));
    L.push(");");
  } else L.push("$pt-extra-colors: ();");
  L.push("", "// Shades of your main colour, for your own CSS: color: $brand-700;");
  for (const s of Object.keys(sc) as (keyof typeof sc)[]) L.push(`$brand-${s}: ${sc[s]};`);
  L.push("", "// Page colours");
  L.push(`$body-bg: ${surf.light.bg};`, `$body-color: ${fix ? fix.light.text : surf.light.text};`, `$body-secondary-color: ${fix ? fix.light.muted : surf.light.muted};`, `$body-secondary-bg: ${surf.light.secondaryBg};`, `$body-tertiary-bg: ${surf.light.tertiary};`, `$border-color: ${surf.light.border};`, `$link-color: ${sc["600"]};`);
  L.push("", "// Corners");
  L.push(pad(`$border-radius: ${rem(R.input)};`, 36) + `// fields and alerts, ${R.input}px`, `$border-radius-sm: ${rem(Math.max(0, R.input - 2))};`, `$border-radius-lg: ${rem(R.card)};`);
  L.push(pad(`$btn-border-radius: ${R.buttonPill ? "50rem" : rem(R.button)};`, 36) + `// buttons, ${R.buttonPill ? "pill" : `${R.button}px`}`);
  L.push(`$btn-border-radius-sm: ${R.buttonPill ? "50rem" : rem(Math.max(0, R.button - 2))};`, `$btn-border-radius-lg: ${R.buttonPill ? "50rem" : rem(R.button + 2)};`);
  L.push(pad(`$card-border-radius: ${rem(R.card)};`, 36) + `// cards, ${R.card}px`, `$modal-content-border-radius: ${rem(R.card)};`);
  L.push(pad(`$badge-border-radius: ${R.badgePill ? "50rem" : rem(R.badge)};`, 36) + `// badges, ${R.badgePill ? "pill" : `${R.badge}px`}`);
  L.push("", "// Borders and shadows", `$border-width: ${bw}px;`, `$card-border-width: ${k.cardOutline === false ? "0" : `${bw}px`};`, `$pt-card-shadow: ${sh[0]};`, `$pt-modal-shadow: ${sh[1]};`);
  L.push("", `// Spacing (${k.density === "comfortable" ? "roomy" : k.density})`, `$btn-padding-y: ${rem(D.by)};`, `$btn-padding-x: ${rem(D.bx)};`, `$input-padding-y: ${rem(D.iy)};`, `$input-padding-x: ${rem(D.ix)};`, `$card-spacer-y: ${rem(D.cy)};`, `$card-spacer-x: ${rem(D.cx)};`);
  L.push("", "// Text");
  const faces = fontFaces(t);
  if (faces) L.push("// Your font files are in public/fonts (they come with the kit).", ...faces.split("\n"));
  L.push(`$font-family-sans-serif: ${f.css.replace(/'/g, '"')};`, pad(`$font-size-base: ${rem(k.size)};`, 36) + `// ${k.size}px`, `$headings-font-weight: ${k.weight};`);
  L.push("", '// Dark mode (data-bs-theme="dark")');
  L.push(`$pt-primary-dark: ${sc["400"]};`, `$body-bg-dark: ${surf.dark.bg};`, `$body-color-dark: ${fix ? fix.dark.text : surf.dark.text};`, `$body-secondary-color-dark: ${fix ? fix.dark.muted : surf.dark.muted};`, `$body-secondary-bg-dark: ${surf.dark.secondaryBg};`, `$body-tertiary-bg-dark: ${surf.dark.tertiary};`, `$border-color-dark: ${surf.dark.border};`, `$link-color-dark: ${sc["300"]};`, `$primary-text-emphasis-dark: ${sc["300"]};`);
  return `${L.join("\n")}\n`;
}

/** resources/sass/purpletab/_theme.scss: loads Bootstrap with the tokens. Never changes between themes. */
export const THEME_SCSS = `// PurpleTab theme loader. Don't edit this file.
// Your values are in _tokens.scss. In resources/sass/app.scss, import this file
// instead of Bootstrap: @import 'purpletab/theme';

@import "tokens";

@import "bootstrap/scss/functions";
@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";

// Your own colours join Bootstrap's list, so they get btn-, text-, bg- and alert- classes.
$theme-colors: map-merge($theme-colors, $pt-extra-colors);

@import "bootstrap/scss/maps";

@each $name, $color in $pt-extra-colors {
  $theme-colors-text: map-merge($theme-colors-text, ($name: shade-color($color, 60%)));
  $theme-colors-bg-subtle: map-merge($theme-colors-bg-subtle, ($name: tint-color($color, 80%)));
  $theme-colors-border-subtle: map-merge($theme-colors-border-subtle, ($name: tint-color($color, 60%)));
  @if $enable-dark-mode {
    $theme-colors-text-dark: map-merge($theme-colors-text-dark, ($name: tint-color($color, 40%)));
    $theme-colors-bg-subtle-dark: map-merge($theme-colors-bg-subtle-dark, ($name: shade-color($color, 80%)));
    $theme-colors-border-subtle-dark: map-merge($theme-colors-border-subtle-dark, ($name: shade-color($color, 40%)));
  }
}

@import "bootstrap/scss/mixins";
@import "bootstrap/scss/utilities";
@import "bootstrap/scss/root";
@import "bootstrap/scss/reboot";
@import "bootstrap/scss/type";
@import "bootstrap/scss/images";
@import "bootstrap/scss/containers";
@import "bootstrap/scss/grid";
@import "bootstrap/scss/tables";
@import "bootstrap/scss/forms";
@import "bootstrap/scss/buttons";
@import "bootstrap/scss/transitions";
@import "bootstrap/scss/dropdown";
@import "bootstrap/scss/button-group";
@import "bootstrap/scss/nav";
@import "bootstrap/scss/navbar";
@import "bootstrap/scss/card";
@import "bootstrap/scss/accordion";
@import "bootstrap/scss/breadcrumb";
@import "bootstrap/scss/pagination";
@import "bootstrap/scss/badge";
@import "bootstrap/scss/alert";
@import "bootstrap/scss/progress";
@import "bootstrap/scss/list-group";
@import "bootstrap/scss/close";
@import "bootstrap/scss/toasts";
@import "bootstrap/scss/modal";
@import "bootstrap/scss/tooltip";
@import "bootstrap/scss/popover";
@import "bootstrap/scss/carousel";
@import "bootstrap/scss/spinners";
@import "bootstrap/scss/offcanvas";
@import "bootstrap/scss/placeholders";
@import "bootstrap/scss/helpers";
@import "bootstrap/scss/utilities/api";

// Things Bootstrap has no setting for.
.card { box-shadow: $pt-card-shadow; }
.modal-content { box-shadow: $pt-modal-shadow; }

// Extra parts for the kit's components: tooltip, avatar, timeline, thin progress bar.
${EXTRAS_CSS}

// A lighter primary in dark mode, so it stays readable on dark backgrounds.
@include color-mode(dark) {
  --#{$prefix}primary: #{$pt-primary-dark};
  --#{$prefix}primary-rgb: #{to-rgb($pt-primary-dark)};

  .btn-primary { @include button-variant($pt-primary-dark, $pt-primary-dark); }
  .btn-outline-primary { @include button-outline-variant($pt-primary-dark); }
}
`;
