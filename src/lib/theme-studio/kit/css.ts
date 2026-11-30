import { buildScale, mix } from "../palette";
import { fixedText } from "./readability";
import {
  BOOTSTRAP_COLORS,
  DENSITY,
  SHADOWS,
  colourOf,
  fontInfo,
  ink,
  isTemplate,
  plainSurfaces,
  radii,
  rem,
  rgbTriplet,
  type StudioTheme,
} from "./model";
import { parseColor } from "./template";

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

function colourRules(k: string, h: string) {
  const on = ink(h);
  const hov = mix(h, "#000000", 0.12);
  const act = mix(h, "#000000", 0.2);
  const rgb = rgbTriplet(h);
  return `.btn-${k}{--bs-btn-color:${on};--bs-btn-bg:${h};--bs-btn-border-color:${h};--bs-btn-hover-color:${on};--bs-btn-hover-bg:${hov};--bs-btn-hover-border-color:${hov};--bs-btn-active-color:${on};--bs-btn-active-bg:${act};--bs-btn-active-border-color:${act};--bs-btn-disabled-color:${on};--bs-btn-disabled-bg:${h};--bs-btn-disabled-border-color:${h};--bs-btn-focus-shadow-rgb:${rgb}}
.btn-outline-${k}{--bs-btn-color:${h};--bs-btn-border-color:${h};--bs-btn-hover-color:${on};--bs-btn-hover-bg:${h};--bs-btn-hover-border-color:${h};--bs-btn-active-color:${on};--bs-btn-active-bg:${h};--bs-btn-active-border-color:${h};--bs-btn-focus-shadow-rgb:${rgb}}
.text-bg-${k}{color:${on}!important;background-color:RGBA(var(--bs-${k}-rgb),var(--bs-bg-opacity,1))!important}
.text-${k}{color:RGBA(var(--bs-${k}-rgb),var(--bs-text-opacity,1))!important}
.bg-${k}{background:RGBA(var(--bs-${k}-rgb),var(--bs-bg-opacity,1))!important}
.border-${k}{border-color:RGBA(var(--bs-${k}-rgb),var(--bs-border-opacity,1))!important}
.link-${k}{color:RGBA(var(--bs-${k}-rgb),var(--bs-link-opacity,1))!important}
.alert-${k}{--bs-alert-color:var(--bs-${k}-text-emphasis);--bs-alert-bg:var(--bs-${k}-bg-subtle);--bs-alert-border-color:var(--bs-${k}-border-subtle);--bs-alert-link-color:var(--bs-${k}-text-emphasis)}`;
}

/**
 * The theme as plain CSS, loaded after Bootstrap's CSS (CDN projects and plain HTML)
 * or after a template's own CSS. preview = for the in-page preview (uploaded fonts come from memory instead).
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
  const bw = B ?? 1;
  const btnR = R.buttonPill ? "50rem" : `${R.button}px`;
  const btnRsm = R.buttonPill ? "50rem" : `${Math.max(0, R.button - 2)}px`;
  const btnRlg = R.buttonPill ? "50rem" : `${R.button + 2}px`;
  const darkPrimary = sc["400"];
  const surf = plainSurfaces(t);
  const darkBg = tpl ? (parseColor(k.tpl!.dark["body-bg"]?.v)?.hex ?? "#212529") : surf.dark.bg;

  const L: string[] = [];
  const Dk: string[] = [];
  const U: string[] = [];
  for (const c of k.palette) {
    const h = c.hex;
    const d = c.name === "primary" ? darkPrimary : h;
    L.push(`--bs-${c.name}:${h};--bs-${c.name}-rgb:${rgbTriplet(h)};--bs-${c.name}-text-emphasis:${mix(h, "#000000", 0.55)};--bs-${c.name}-bg-subtle:${mix(h, "#ffffff", 0.84)};--bs-${c.name}-border-subtle:${mix(h, "#ffffff", 0.62)};`);
    Dk.push(`--bs-${c.name}:${d};--bs-${c.name}-rgb:${rgbTriplet(d)};--bs-${c.name}-text-emphasis:${mix(d, "#ffffff", 0.4)};--bs-${c.name}-bg-subtle:${mix(d, darkBg, 0.82)};--bs-${c.name}-border-subtle:${mix(d, darkBg, 0.55)};`);
    U.push(colourRules(c.name, h));
  }
  const fix = k.fixText ? fixedText(t) : null;
  const imp = tpl ? "!important" : "";
  const dOn = ink(darkPrimary);
  const dHov = mix(darkPrimary, "#ffffff", 0.15);

  const card = [`--bs-card-border-radius:${R.card}px`, `--bs-card-inner-border-radius:${Math.max(0, R.card - bw)}px`];
  if (D) card.push(`--bs-card-spacer-y:${D.cy}px`, `--bs-card-spacer-x:${D.cx}px`, `--bs-card-cap-padding-y:${Math.round(D.cy * 0.75)}px`, `--bs-card-cap-padding-x:${D.cx}px`);
  if (k.cardOutline !== null) card.push(`--bs-card-border-width:${k.cardOutline ? bw : 0}px`, ...(k.cardOutline ? ["--bs-card-border-color:var(--bs-border-color)"] : []));
  if (!tpl) card.push("--bs-card-bg:var(--pt-card-bg)");
  if (SH) card.push("--bs-card-box-shadow:var(--pt-shadow)", "box-shadow:var(--pt-shadow)");

  const out: string[] = [];
  out.push(`/* PurpleTab theme: ${t.name.replace(/\*\//g, "")}. ${tpl ? `Load after your template's ${k.tpl!.file.replace(/\*\//g, "")}.` : "Load after bootstrap.min.css."} Made with Theme Studio; change it there and replace this file. */`);
  if (!opts.preview) {
    const faces = fontFaces(t, opts.fontBase);
    if (faces) out.push(faces);
  }
  out.push(`:root,[data-bs-theme=light]{
${L.join("\n")}
${
  tpl
    ? ""
    : `--bs-body-bg:${surf.light.bg};--bs-body-bg-rgb:${rgbTriplet(surf.light.bg)};--bs-body-color:${surf.light.text};--bs-body-color-rgb:${rgbTriplet(surf.light.text)};
--bs-secondary-color:${surf.light.muted};--bs-secondary-bg:${surf.light.secondaryBg};--bs-tertiary-bg:${surf.light.tertiary};--bs-tertiary-bg-rgb:${rgbTriplet(surf.light.tertiary)};--bs-border-color:${surf.light.border};--pt-card-bg:${surf.light.card};
--bs-link-color:${sc["600"]};--bs-link-color-rgb:${rgbTriplet(sc["600"])};--bs-link-hover-color:${sc["700"]};--bs-link-hover-color-rgb:${rgbTriplet(sc["700"])};
`
}${fix ? `--bs-body-color:${fix.light.text}${imp};--bs-body-color-rgb:${rgbTriplet(fix.light.text)}${imp};--bs-secondary-color:${fix.light.muted}${imp};\n` : ""}--bs-focus-ring-color:rgba(${rgbTriplet(t.brand)}, .25);--pt-focus-border:${sc["300"]};
--bs-form-invalid-color:${colourOf(k, "danger")};--bs-form-invalid-border-color:${colourOf(k, "danger")};
${B != null ? `--bs-border-width:${B}px;` : ""}--bs-border-radius:${R.input}px;--bs-border-radius-sm:${Math.max(0, R.input - 2)}px;--bs-border-radius-lg:${R.card}px;
--bs-font-sans-serif:${f.css};--bs-body-font-family:${f.css};--bs-body-font-size:${rem(k.size)};${SH ? `\n--pt-shadow:${SH[0]};--pt-shadow-pop:${SH[1]};` : ""}
}`);
  out.push(`[data-bs-theme=dark]{
${Dk.join("\n")}
${
  tpl
    ? ""
    : `--bs-body-bg:${surf.dark.bg};--bs-body-bg-rgb:${rgbTriplet(surf.dark.bg)};--bs-body-color:${surf.dark.text};--bs-body-color-rgb:${rgbTriplet(surf.dark.text)};--bs-emphasis-color:#ffffff;
--bs-secondary-color:${surf.dark.muted};--bs-secondary-bg:${surf.dark.secondaryBg};--bs-tertiary-bg:${surf.dark.tertiary};--bs-tertiary-bg-rgb:${rgbTriplet(surf.dark.tertiary)};--bs-border-color:${surf.dark.border};--pt-card-bg:${surf.dark.card};
--bs-link-color:${sc["300"]};--bs-link-color-rgb:${rgbTriplet(sc["300"])};--bs-link-hover-color:${sc["200"]};--bs-link-hover-color-rgb:${rgbTriplet(sc["200"])};
`
}${fix ? `--bs-body-color:${fix.dark.text}${imp};--bs-body-color-rgb:${rgbTriplet(fix.dark.text)}${imp};--bs-secondary-color:${fix.dark.muted}${imp};\n` : ""}--bs-focus-ring-color:rgba(${rgbTriplet(darkPrimary)}, .3);--pt-focus-border:${sc["400"]};${
    SH ? `\n--pt-shadow:${k.shadow === "none" ? "none" : "0 1px 2px rgba(0,0,0,.4), 0 2px 8px rgba(0,0,0,.3)"};--pt-shadow-pop:${k.shadow === "none" ? "none" : "0 24px 48px -12px rgba(0,0,0,.6)"};` : ""
  }
}`);
  if (tpl) out.push(`body{font-family:var(--bs-body-font-family)${k.tpl!.bodyFontImportant ? "!important" : ""}}`);
  out.push(`h1,h2,h3,h4,h5,h6,.h1,.h2,.h3,.h4,.h5,.h6{font-weight:${k.weight}}`);
  out.push(`.btn{--bs-btn-border-radius:${btnR}${D ? `;--bs-btn-padding-y:${D.by}px;--bs-btn-padding-x:${D.bx}px` : ""}${B != null ? `;--bs-btn-border-width:${B}px` : ""};--bs-btn-font-weight:500}
.btn-sm{--bs-btn-border-radius:${btnRsm}${D ? `;--bs-btn-padding-y:${Math.max(2, D.by - 2)}px;--bs-btn-padding-x:${D.bx - 4}px` : ""}}
.btn-lg{--bs-btn-border-radius:${btnRlg}${D ? `;--bs-btn-padding-y:${D.by + 3}px;--bs-btn-padding-x:${D.bx + 6}px` : ""}}`);
  out.push(U.join("\n"));
  out.push(`[data-bs-theme=dark] .btn-primary{--bs-btn-color:${dOn};--bs-btn-bg:${darkPrimary};--bs-btn-border-color:${darkPrimary};--bs-btn-hover-color:${dOn};--bs-btn-hover-bg:${dHov};--bs-btn-hover-border-color:${dHov};--bs-btn-active-bg:${dHov};--bs-btn-active-color:${dOn}}
[data-bs-theme=dark] .btn-outline-primary{--bs-btn-color:${darkPrimary};--bs-btn-border-color:${darkPrimary};--bs-btn-hover-bg:${darkPrimary};--bs-btn-hover-color:${dOn};--bs-btn-active-bg:${darkPrimary};--bs-btn-active-color:${dOn}}
[data-bs-theme=dark] .text-bg-primary{color:${dOn}!important}`);
  out.push(`.form-control,.form-select{border-radius:${R.input}px${D ? `;padding-top:${D.iy}px;padding-bottom:${D.iy}px;padding-left:${D.ix}px` : ""}${B != null ? `;border-width:${B}px` : ""}}${D ? `\n.form-control{padding-right:${D.ix}px}` : ""}
.form-control:focus,.form-select:focus{border-color:var(--pt-focus-border);box-shadow:0 0 0 .25rem var(--bs-focus-ring-color)}
.form-check-input:checked{background-color:var(--bs-primary);border-color:var(--bs-primary)}
.form-check-input:focus{border-color:var(--pt-focus-border);box-shadow:0 0 0 .25rem var(--bs-focus-ring-color)}`);
  out.push(`.card{${card.join(";")}}`);
  if (!tpl) out.push(`.card-header{border-bottom:${bw}px solid var(--bs-border-color)}\n.card .table{--bs-table-bg:transparent}`);
  if (D) out.push(`.card .table>:not(caption)>*>*{padding-left:${D.cx}px;padding-right:${D.cx}px}`);
  out.push(`.badge{--bs-badge-border-radius:${R.badgePill ? "50rem" : `${R.badge}px`};--bs-badge-font-weight:600}
.alert{--bs-alert-border-radius:${R.input}px}
.modal{--bs-modal-border-radius:${R.card}px;--bs-modal-inner-border-radius:${Math.max(0, R.card - bw)}px${tpl ? "" : ";--bs-modal-bg:var(--pt-card-bg)"}}${SH ? `\n.modal-content{box-shadow:var(--pt-shadow-pop)}` : ""}`);
  return out.join("\n");
}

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
  L.push(`// PurpleTab theme: ${t.name.replace(/[\r\n]+/g, " ")}`,"// This is the only file that changes when you edit your theme.", "// Change it in Theme Studio, download it again and replace this file.");
  L.push("", "// Colours");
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

// A lighter primary in dark mode, so it stays readable on dark backgrounds.
@include color-mode(dark) {
  --#{$prefix}primary: #{$pt-primary-dark};
  --#{$prefix}primary-rgb: #{to-rgb($pt-primary-dark)};

  .btn-primary { @include button-variant($pt-primary-dark, $pt-primary-dark); }
  .btn-outline-primary { @include button-outline-variant($pt-primary-dark); }
}
`;
