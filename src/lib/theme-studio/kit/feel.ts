/**
 * Look and Motion: the parts of the theme file that make Bootstrap feel modern.
 * Look = borders, shadows, focus, fields and headings. Motion = how things respond and arrive.
 * Everything here is plain CSS (it also goes into the Vite kit as _look.scss) and reads theme variables.
 */
import { heading, rule } from "./cssfmt";
import { LOOKS, MOTIONS, isTemplate, plainSurfaces, shadowsFor, type StudioTheme } from "./model";

const ROOT = ':root,\n[data-bs-theme="light"]';
const DARK = '[data-bs-theme="dark"]';
const HEADINGS = "h1, h2, h3, h4, h5, h6,\n.h1, .h2, .h3, .h4, .h5, .h6";
const TRACKING = { classic: null, modern: "-.02em", soft: "-.01em", bold: "-.03em" } as const;

/** Solid buttons for every colour in the theme, e.g. ".btn-primary, .btn-secondary, …". */
const solidButtons = (t: StudioTheme) => t.kit.palette.map((c) => `.btn-${c.name}`).join(",\n");

/** The Look settings section (variables people can change by hand). Empty lines for Classic. */
export function lookSettings(t: StudioTheme, num = ""): string[] {
  const look = t.kit.look;
  const L = LOOKS[look];
  if (look === "classic") return [heading(`${num}Look: ${L.label}`, "Bootstrap's own look: no extra rules. Pick another look in Theme Studio for more.")];
  const s = plainSurfaces(t);
  const tpl = isTemplate(t);
  const vars: string[] = [`--pt-heading-tracking: ${TRACKING[look]};  /* letter spacing of headings */`];
  if (look === "modern") vars.push("--pt-ring: 0 0 0 2px var(--bs-body-bg), 0 0 0 4px rgba(var(--bs-primary-rgb), .55);  /* focus ring */");
  if (look === "soft") vars.push(`--pt-field-bg: ${tpl ? "var(--bs-tertiary-bg)" : s.light.field};  /* filled fields */`);
  const out = [heading(`${num}Look: ${L.label}`, L.desc), rule(ROOT, vars)];
  if (look === "soft" && !tpl) out.push(rule(DARK, [`--pt-field-bg: ${s.dark.field};`]));
  return out;
}

/** The rules a look adds. Only variables, so they follow the settings above. */
export function lookRules(t: StudioTheme): string[] {
  const look = t.kit.look;
  if (look === "classic") return [];
  const out = [heading(`Look: ${LOOKS[look].label}`)];
  if (look === "modern") {
    out.push(
      rule(".card", ["--bs-card-cap-bg: transparent;"]),
      rule(".card-header", ["font-weight: 600;"]),
      "/* A little depth on solid buttons. */",
      rule(solidButtons(t), ["box-shadow: 0 1px 2px rgba(16, 24, 40, .12), inset 0 1px 0 rgba(255, 255, 255, .14);"]),
      "/* A thin ring in your colour instead of Bootstrap's wide glow. */",
      rule(".form-control:focus,\n.form-select:focus", ["border-color: var(--bs-border-color);", "box-shadow: var(--pt-ring);"]),
      rule(".btn:focus-visible,\n.nav-link:focus-visible,\n.page-link:focus-visible,\n.form-check-input:focus", ["box-shadow: var(--pt-ring);"]),
      rule(".dropdown-menu", ["box-shadow: var(--pt-shadow-pop, none);"]),
      rule(".table > thead th", ["font-weight: 500;", "font-size: .8125rem;", "color: var(--bs-secondary-color);"]),
    );
  }
  if (look === "soft") {
    out.push(
      rule(".card", ["--bs-card-cap-bg: transparent;"]),
      rule(".card-header", ["border-bottom: 0;", "padding-bottom: 0;", "font-weight: 600;"]),
      rule(".card-footer", ["border-top: 0;"]),
      "/* Secondary buttons are filled instead of outlined. */",
      rule(".btn-outline-secondary", [
        "--bs-btn-bg: var(--pt-field-bg);",
        "--bs-btn-border-color: transparent;",
        "--bs-btn-color: var(--bs-body-color);",
        "--bs-btn-hover-bg: var(--bs-border-color);",
        "--bs-btn-hover-border-color: transparent;",
        "--bs-btn-hover-color: var(--bs-body-color);",
        "--bs-btn-active-bg: var(--bs-border-color);",
        "--bs-btn-active-border-color: transparent;",
        "--bs-btn-active-color: var(--bs-body-color);",
      ]),
      "/* Filled fields; the border shows when you type in them. */",
      rule(".form-control,\n.form-select", ["background-color: var(--pt-field-bg);", "border-color: transparent;"]),
      rule(".form-control:focus,\n.form-select:focus", ["background-color: var(--bs-body-bg);", "border-color: rgba(var(--bs-primary-rgb), .5);", "box-shadow: 0 0 0 4px rgba(var(--bs-primary-rgb), .15);"]),
      rule(".alert", ["border-color: transparent;"]),
      rule(".dropdown-menu", ["border-color: transparent;", "box-shadow: var(--pt-shadow-pop, none);"]),
    );
  }
  if (look === "bold") {
    out.push(
      rule(".card-header", ["--bs-card-cap-bg: var(--bs-tertiary-bg);", "font-weight: 800;", "text-transform: uppercase;", "font-size: .8125rem;", "letter-spacing: .06em;"]),
      "/* Buttons get the same thick border and a small hard shadow. */",
      rule(`${solidButtons(t)},\n.btn-outline-secondary`, [
        "--bs-btn-border-color: var(--bs-border-color);",
        "--bs-btn-hover-border-color: var(--bs-border-color);",
        "--bs-btn-active-border-color: var(--bs-border-color);",
        "box-shadow: 2px 2px 0 var(--bs-border-color);",
      ]),
      rule(".btn-outline-secondary", ["--bs-btn-color: var(--bs-body-color);", "--bs-btn-hover-bg: var(--bs-tertiary-bg);", "--bs-btn-hover-color: var(--bs-body-color);", "--bs-btn-active-bg: var(--bs-tertiary-bg);", "--bs-btn-active-color: var(--bs-body-color);"]),
      rule(".form-label", ["font-weight: 700;", "font-size: .8125rem;", "text-transform: uppercase;", "letter-spacing: .05em;"]),
      rule(".form-control:focus,\n.form-select:focus", ["border-color: var(--bs-border-color);", "box-shadow: 3px 3px 0 var(--bs-primary);"]),
      rule(".alert,\n.dropdown-menu,\n.toast", ["border-color: var(--bs-border-color);", "box-shadow: var(--pt-shadow, none);"]),
      rule(".badge", ["border: var(--bs-border-width) solid var(--bs-border-color);"]),
    );
  }
  out.push(rule(HEADINGS, ["letter-spacing: var(--pt-heading-tracking);"]));
  return out;
}

/** The Motion settings section. */
export function motionSettings(t: StudioTheme, num = ""): string[] {
  const k = t.kit;
  const m = MOTIONS[k.motion];
  return [
    heading(`${num}Motion: ${m.label}`, "One set of speeds and one curve for every animation. To slow everything", "down or speed it up, change the three speeds. 0ms turns motion off."),
    rule(":root", [
      `--pt-motion-fast: ${m.fast}ms;  /* hover, press, focus */`,
      `--pt-motion-base: ${m.base}ms;  /* menus, tabs, cards */`,
      `--pt-motion-slow: ${m.slow}ms;  /* pop-ups, panels, messages */`,
      `--pt-ease-out: ${m.ease};  /* things arriving */`,
      `--pt-press-scale: ${k.motionPress ? m.press : 1};  /* buttons when pressed */`,
      `--pt-lift: ${k.motionLift ? m.lift : 0}px;  /* clickable cards on hover */`,
      `--pt-enter-distance: ${m.enter}px;  /* how far messages travel in */`,
    ]),
  ];
}

/** What a device that asks for less motion gets: no movement, quick fades only. */
const REDUCE = [
  rule(".btn:active,\n.pt-card-link:hover,\n.modal.fade .modal-dialog,\n.modal.show .modal-dialog", ["transform: none !important;"]),
  rule(".dropdown-menu.show,\n.alert,\n.toast.showing,\n.toast.show", ["animation-name: pt-fade !important;"]),
];

/** The rules Motion adds. previewReduce = act as a "reduce motion" device (Theme Studio's preview only). */
export function motionRules(t: StudioTheme, opts: { previewReduce?: boolean } = {}): string[] {
  const k = t.kit;
  const out = [heading("Motion")];
  if (k.motion === "off") {
    out.push(
      "/* Motion is off: Bootstrap's own fades and slides are switched off too. */",
      rule(".fade,\n.collapsing,\n.modal .modal-dialog,\n.offcanvas,\n.btn,\n.form-control,\n.form-select,\n.form-check-input", ["transition: none !important;"]),
    );
    return out;
  }
  const t1 = (p: string, d = "fast") => `${p} var(--pt-motion-${d}) var(--pt-ease-out)`;
  out.push(
    "/* Buttons, links and fields respond smoothly instead of snapping. */",
    rule(".btn,\n.nav-link,\n.dropdown-item,\n.page-link,\n.list-group-item-action", [
      `transition: ${["color", "background-color", "border-color", "box-shadow", "transform"].map((p) => t1(p)).join(",\n    ")};`,
    ]),
    rule(".form-control,\n.form-select,\n.form-check-input", [`transition: ${["border-color", "box-shadow", "background-color"].map((p) => t1(p)).join(",\n    ")},\n    ${t1("background-position", "base")};`]),
  );
  if (k.motionPress) {
    out.push("/* Press: the button sinks a little, so a click feels received. */");
    out.push(
      k.look === "bold"
        ? rule(".btn:active:not(:disabled)", ["transform: translate(2px, 2px);", "box-shadow: none;"])
        : rule(".btn:active:not(:disabled)", ["transform: scale(var(--pt-press-scale));"]),
    );
  }
  if (k.motionLift)
    out.push(
      '/* Clickable cards (x-ui.card href="…") rise on hover and settle when pressed. */',
      rule(".pt-card-link", [`transition: ${t1("transform", "base")}, ${t1("box-shadow", "base")};`]),
      rule(".pt-card-link:hover", ["transform: translateY(calc(-1 * var(--pt-lift)));", "box-shadow: var(--pt-shadow-raised, 0 10px 24px -8px rgba(16, 24, 40, .2));"]),
      rule(".pt-card-link:active", ["transform: translateY(0);", "transition-duration: var(--pt-motion-fast);"]),
    );
  if (k.motionAnimate)
    out.push(
      "/* Pop-ups grow in from the middle instead of sliding down from the top. */",
      rule(".modal.fade", [`transition: ${t1("opacity", "slow")};`]),
      rule(".modal.fade .modal-dialog", ["transform: scale(.96) translateY(var(--pt-enter-distance));", `transition: ${t1("transform", "slow")};`]),
      rule(".modal.show .modal-dialog", ["transform: none;"]),
      "/* Menus open from their button. */",
      rule(".dropdown-menu.show", [`animation: pt-pop ${"var(--pt-motion-base) var(--pt-ease-out)"};`, "transform-origin: top;"]),
      "/* Messages arrive from below, so they get noticed. */",
      rule(".alert", ["animation: pt-enter var(--pt-motion-slow) var(--pt-ease-out) both;"]),
      rule(".toast.showing,\n.toast.show", ["animation: pt-enter var(--pt-motion-slow) var(--pt-ease-out);"]),
      "/* Accordions and side panels use the same speed and curve. */",
      rule(".collapsing", [`transition: ${t1("height", "slow")};`]),
      rule(".accordion-button::after", [`transition: ${t1("transform", "base")};`]),
      rule(".offcanvas", [`transition: ${t1("transform", "slow")};`]),
      "@keyframes pt-pop {\n  from {\n    opacity: 0;\n    transform: translateY(-4px) scale(.98);\n  }\n}",
      "@keyframes pt-enter {\n  from {\n    opacity: 0;\n    transform: translateY(var(--pt-enter-distance));\n  }\n}",
    );
  out.push(
    "@keyframes pt-fade {\n  from { opacity: 0; }\n}",
    "/* People who ask their device for less motion get quick fades only. */",
    `@media (prefers-reduced-motion: reduce) {\n${REDUCE.map((r) => r.replace(/^/gm, "  ")).join("\n")}\n}`,
  );
  if (opts.previewReduce) out.push("/* Preview only: acting as a device that asks for less motion. */", ...REDUCE);
  return out;
}

/** The shadow variables the Look and Motion rules read, for the Vite kit (the CSS kit has them in its Borders section). */
function shadowVars(t: StudioTheme): string[] {
  const k = t.kit;
  if (k.shadow === "none" || k.shadow === "template") return [];
  const [card, pop, raised] = shadowsFor(k.look, k.shadow);
  return [rule(ROOT, [`--pt-shadow: ${card};`, `--pt-shadow-pop: ${pop};`, `--pt-shadow-raised: ${raised};`])];
}

/**
 * resources/sass/purpletab/_look.scss for the Vite kit: the Look and Motion sections on their own.
 * It is imported after Bootstrap, so its rules win. Plain CSS is valid SCSS.
 */
export function lookScss(t: StudioTheme) {
  const L = [
    "// ==========================================================================",
    "// PurpleTab theme: look and motion. Imported after Bootstrap by _theme.scss.",
    "// Change it in Theme Studio and download it again, or change the values in",
    "// the Look and Motion sections below by hand.",
    "// ==========================================================================",
    "",
    ...shadowVars(t),
    "",
    ...lookSettings(t),
    "",
    ...motionSettings(t),
    "",
    ...lookRules(t),
    "",
    ...motionRules(t),
  ];
  return `${L.filter((s, i, a) => s !== "" || a[i - 1] !== "").join("\n")}\n`;
}
