import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import postcss from "postcss";
import * as sass from "sass";
import { describe, expect, it } from "vitest";
import { getExporter } from "../exporters";
import { contrast } from "../palette";
import { CATEGORIES, COMPONENTS } from "./components";
import { THEME_SCSS, themeCss, tokensScss } from "./css";
import { lookScss } from "./feel";
import { guideSteps, installMarkdown } from "./guide";
import { kitFiles, readThemeJson, themeJson, treeLines } from "./kit";
import { defaultKit, legacyTheme, radii, withKit, type StudioTheme } from "./model";
import { checks, textNeedsFix } from "./readability";
import { TemplateError, parseColor, parseTemplate, previewCss } from "./template";

const FIXTURE = readFileSync(join(__dirname, "fixtures", "template.css"), "utf8");

function theme(patch: Partial<StudioTheme["kit"]> = {}, brand = "#7c3aed"): StudioTheme {
  const t = withKit({ name: "Acme Shop", brand, neutral: "zinc", radius: 0.5, font: "figtree" });
  t.kit = { ...t.kit, ...patch };
  return t;
}

function templateTheme(): StudioTheme {
  const tpl = parseTemplate(FIXTURE, "styles.css");
  const t = theme({ base: "template", tpl, palette: tpl.colors.map((c) => ({ name: c.name, hex: c.hex, def: c.hex })), shadow: "template", density: "template", border: "template", cardOutline: null }, tpl.colors[0].hex);
  return t;
}

describe("template reader", () => {
  const tpl = parseTemplate(FIXTURE, "styles.css");

  it("finds every theme colour, primary first, and skips non-colours", () => {
    expect(tpl.colors.map((c) => c.name)).toEqual(["primary", "secondary", "success", "warning", "danger", "muted"]);
    expect(tpl.colors[0].hex).toBe("#2a7de1");
    expect(tpl.colors.some((c) => c.name === "white" || c.name === "teal")).toBe(false);
  });

  it("reads corners, font, size, heading weight, version and template parts", () => {
    expect(tpl.radius).toEqual({ button: "30px", input: "8px", card: "10px", badge: "30px" });
    expect(tpl.cardBorder).toBe(0);
    expect(tpl.font).toEqual({ name: "Poppins", stack: '"Poppins", sans-serif', remote: true });
    expect(tpl.size).toBe(15);
    expect(tpl.weight).toBe(500); // the later rule wins
    expect(tpl.version).toBe("5.3.2");
    expect(tpl.parts).toEqual(["Sidebar", "Top bar", "Select2"]);
    expect(tpl.colorThemes).toEqual(["Ocean_Theme", "Grape_Theme"]);
    expect(tpl.bodyFontImportant).toBe(true);
    expect(tpl.complete).toBe(false);
  });

  it("keeps an earlier !important value over a later plain one, like the browser", () => {
    expect(tpl.dark["body-color"]).toEqual({ v: "rgb(240 242 245 / 60%)", imp: true });
    expect(tpl.dark["body-bg"].v).toBe("#1a2636");
  });

  it("explains each problem it finds", () => {
    const text = tpl.notes.map((n) => n.text).join("\n");
    expect(text).toContain("--bs-secondary is #b30d0d, but --bs-secondary-rgb is 60, 200, 210 (#3cc8d2)");
    expect(text).toContain(".text-primary is fixed to #b30d0d with !important");
    expect(text).toContain("bg-primary is a gradient");
    expect(text).toContain("2 colour themes (Ocean_Theme, Grape_Theme)");
    expect(text).toMatch(/2 rules contain SCSS code/);
    expect(text).toContain("Button colours are written into the file");
    expect(text).toContain("Poppins is loaded from an outside font site");
    expect(tpl.notes.filter((n) => n.level === "warn")).toHaveLength(3);
  });

  it("refuses files that aren't a Bootstrap theme, with a reason", () => {
    expect(() => parseTemplate(".select2 { color: red }")).toThrow(TemplateError);
    expect(() => parseTemplate(".select2 { color: red }")).toThrow(/--bs-primary/);
  });

  it("reads hex, short hex and both rgb() syntaxes", () => {
    expect(parseColor("#FFF")).toEqual({ hex: "#ffffff", a: 1 });
    expect(parseColor("rgba(118, 139, 158, 0.75)")).toEqual({ hex: "#768b9e", a: 0.75 });
    expect(parseColor("rgb(234 239 244 / 60%)")).toEqual({ hex: "#eaeff4", a: 0.6 });
    expect(parseColor("var(--x)")).toBeNull();
  });

  it("makes the CSS safe for the preview frame", () => {
    const out = previewCss('@import url(https://fonts.example.com/x.css);\n.a{color:red}</style><script>alert(1)</script>');
    expect(out).not.toContain("@import");
    expect(out).not.toMatch(/<\/style/i);
  });
});

/** Every declaration in the CSS as "selector|property" → value (the last one wins, like the browser). */
function decls(css: string) {
  const map = new Map<string, string>();
  postcss.parse(css).walkDecls((d) => {
    const sel = d.parent && "selector" in d.parent ? (d.parent.selector as string).replace(/\s+/g, " ") : (d.parent as { name?: string })?.name ?? "";
    map.set(`${sel}|${d.prop}`, d.value + (d.important ? " !important" : ""));
  });
  return map;
}
const ROOT = ':root, [data-bs-theme="light"]';

describe("theme CSS (CDN, plain HTML and template projects)", () => {
  it("is valid CSS with every colour, including added ones", () => {
    const t = theme({ palette: [...defaultKit("#7c3aed").palette, { name: "brand-2", hex: "#0ea5e9", def: null, custom: true }] });
    const d = decls(themeCss(t));
    expect(d.get(`${ROOT}|--bs-primary`)).toBe("#7c3aed");
    expect(d.get(`${ROOT}|--bs-primary-rgb`)).toBe("124, 58, 237");
    expect(d.get(`${ROOT}|--pt-on-primary`)).toBe("#ffffff");
    for (const cls of [".btn-brand-2", ".btn-outline-brand-2", ".text-bg-brand-2", ".text-brand-2", ".bg-brand-2", ".border-brand-2", ".link-brand-2", ".alert-brand-2"])
      expect([...d.keys()].some((key) => key.startsWith(`${cls}|`))).toBe(true);
    expect(d.get(`${ROOT}|--bs-body-bg`)).toMatch(/^#/); // plain Bootstrap gets page colours from the neutral greys
  });

  it("is laid out in commented sections, with the generated rules last", () => {
    const css = themeCss(theme());
    const at = (s: string) => css.indexOf(s);
    expect(at("/* 1. Colours")).toBeGreaterThan(0);
    for (const s of ["2. Page colours", "3. Text", "4. Corners", "5. Borders and shadows", "6. Spacing", "7. Look: Modern", "8. Motion: Subtle", "9. Dark mode"]) expect(at(s)).toBeGreaterThan(at("/* 1. Colours"));
    expect(at("Generated: everything below")).toBeGreaterThan(at("9. Dark mode"));
    expect(css).toContain("If you change a colour by hand, change its -rgb line to match.");
    // Nothing is minified: one declaration per line.
    expect(css.split("\n").every((l) => (l.match(/;/g) ?? []).length <= 1 || l.trim().startsWith("/*"))).toBe(true);
  });

  it("the classes read the colour variable, so editing --bs-primary by hand changes them", () => {
    const d = decls(themeCss(theme()));
    expect(d.get(".bg-primary|background-color")).toBe("color-mix(in srgb, var(--bs-primary) calc(var(--bs-bg-opacity, 1) * 100%), transparent) !important");
    expect(d.get(".text-primary|color")).toContain("var(--bs-primary)");
    expect(d.get(".btn-primary|--bs-btn-bg")).toBe("var(--bs-primary)");
    expect(d.get(".btn-primary|--bs-btn-hover-bg")).toContain("var(--bs-primary)");
    expect(d.get(".btn-primary|--bs-btn-color")).toBe("var(--pt-on-primary)");
    expect(d.get(`${ROOT}|--bs-primary-bg-subtle`)).toContain("var(--bs-primary)");
    // Hex values appear in the settings sections only, not in the generated rules.
    const generated = themeCss(theme()).split("Generated: everything below")[1];
    expect(generated).not.toMatch(/#[0-9a-f]{6}\b/i);
  });

  it("uses corner, border, shadow, spacing and font settings", () => {
    const t = theme({ perPart: true, parts: { button: 6, input: 9, card: 14, badge: 4 }, pills: { button: true, badge: false }, border: 2, shadow: "strong", density: "compact", size: 16, weight: 700 });
    const d = decls(themeCss(t));
    expect(d.get(`${ROOT}|--pt-radius-button`)).toBe("50rem");
    expect(d.get(`${ROOT}|--pt-radius-field`)).toBe("9px");
    expect(d.get(`${ROOT}|--pt-radius-card`)).toBe("14px");
    expect(d.get(`${ROOT}|--pt-radius-badge`)).toBe("4px");
    expect(d.get(`${ROOT}|--pt-border-width`)).toBe("2px");
    expect(d.get(`${ROOT}|--pt-button-padding-y`)).toBe("4px");
    expect(d.get(`${ROOT}|--pt-button-padding-x`)).toBe("10px");
    expect(d.get(`${ROOT}|--bs-body-font-size`)).toBe("1rem");
    expect(d.get(`${ROOT}|--pt-heading-weight`)).toBe("700");
    expect(d.get(`${ROOT}|--bs-body-font-family`)).toContain('"Figtree"');
    expect(d.get(".btn|--bs-btn-border-radius")).toBe("var(--pt-radius-button)");
    expect(d.get(".btn|--bs-btn-padding-y")).toBe("var(--pt-button-padding-y)");
    expect(d.get(".btn|--bs-btn-border-width")).toBe("var(--pt-border-width)");
    expect(d.get(".card|--bs-card-border-radius")).toBe("var(--pt-radius-card)");
    expect(d.get(".badge|--bs-badge-border-radius")).toBe("var(--pt-radius-badge)");
    expect(d.get(".card|box-shadow")).toBe("var(--pt-shadow)");
  });

  it("on a template, keeps the template's page colours and the settings left on Template's", () => {
    const css = themeCss(templateTheme());
    const d = decls(css);
    expect(d.has(`${ROOT}|--bs-body-bg`)).toBe(false);
    expect(css).not.toContain("--bs-btn-padding-y");
    expect(css).not.toMatch(/--pt-shadow(-pop|-raised)?:/); // the template keeps its own shadows
    expect(d.get(`${ROOT}|--bs-secondary`)).toBe("#b30d0d");
    expect(d.get(`${ROOT}|--bs-secondary-rgb`)).toBe("179, 13, 13"); // the rgb mismatch is fixed
    expect(d.get("body|font-family")).toBe("var(--bs-body-font-family) !important");
    expect(css).toContain("Load this file after your template's styles.css");
  });

  it("adds @font-face rules for uploaded fonts, except in the preview", () => {
    const t = theme({ fontSource: "upload", customFont: { family: "Satoshi", faces: [{ file: "Satoshi-Regular.woff2", weight: 400, style: "normal" }, { file: "Satoshi-Bold.ttf", weight: 700, style: "normal" }] } });
    const css = themeCss(t, { fontBase: "/fonts/" });
    expect(css).toContain("src: url('/fonts/Satoshi-Bold.ttf') format('truetype');");
    expect(css).toContain("font-family: 'Satoshi';");
    expect(decls(css).get(`${ROOT}|--bs-body-font-family`)).toContain("'Satoshi'");
    expect(themeCss(t, { preview: true })).not.toContain("@font-face");
  });
});

describe("SCSS kit (Laravel + Vite)", () => {
  it("compiles with real Bootstrap 5.3 the way a Laravel app imports it", () => {
    const t = theme({
      palette: [...defaultKit("#7c3aed").palette, { name: "brand-2", hex: "#0ea5e9", def: null, custom: true }],
      fontSource: "upload",
      customFont: { family: "Satoshi", faces: [{ file: "Satoshi-Regular.woff2", weight: 400, style: "normal" }] },
    });
    const dir = mkdtempSync(join(tmpdir(), "pt-sass-"));
    mkdirSync(join(dir, "purpletab"));
    writeFileSync(join(dir, "purpletab", "_tokens.scss"), tokensScss(t));
    writeFileSync(join(dir, "purpletab", "_theme.scss"), THEME_SCSS);
    writeFileSync(join(dir, "purpletab", "_look.scss"), lookScss(t));
    // Laravel UI's own files.
    writeFileSync(join(dir, "_variables.scss"), "$body-bg: #f8fafc;\n$font-family-sans-serif: 'Nunito', sans-serif;\n$font-size-base: 0.9rem;\n$line-height-base: 1.6;\n");
    writeFileSync(join(dir, "app.scss"), "// Fonts\n@import url('https://fonts.bunny.net/css?family=figtree:400,500,600,700');\n\n// Variables\n@import 'variables';\n\n// Bootstrap\n@import 'purpletab/theme';\n");
    const out = sass.compile(join(dir, "app.scss"), { loadPaths: [join(process.cwd(), "node_modules")], quietDeps: true, silenceDeprecations: ["import", "global-builtin", "color-functions", "mixed-decls"], logger: sass.Logger.silent }).css;
    expect(out).toContain("--bs-primary: #7c3aed;");
    expect(out).toContain("--bs-body-font-size: 0.9375rem;"); // the theme wins over Laravel's 0.9rem
    expect(out).toContain('"Satoshi"');
    expect(out).toContain("@font-face");
    for (const cls of [".btn-brand-2 {", ".alert-brand-2 {", ".text-bg-brand-2 {", ".bg-brand-2 {", ".text-brand-2 {"]) expect(out).toContain(cls);
    expect(out).toMatch(/--bs-brand-2-text-emphasis:/);
    expect(out).toMatch(/\[data-bs-theme=dark\] \{[^}]*--bs-primary: #/);
    expect(out).toMatch(/\[data-bs-theme=dark\] \.btn-primary \{/);
    expect(out).toMatch(/\.card \{[^}]*box-shadow:/);
    expect(out.indexOf("@import url(")).toBeLessThan(out.indexOf(":root"));
  }, 30000);
});

describe("look and motion", () => {
  const compile = (t: StudioTheme) => {
    const dir = mkdtempSync(join(tmpdir(), "pt-look-"));
    mkdirSync(join(dir, "purpletab"));
    writeFileSync(join(dir, "purpletab", "_tokens.scss"), tokensScss(t));
    writeFileSync(join(dir, "purpletab", "_theme.scss"), THEME_SCSS);
    writeFileSync(join(dir, "purpletab", "_look.scss"), lookScss(t));
    writeFileSync(join(dir, "app.scss"), "@import 'purpletab/theme';\n");
    return sass.compile(join(dir, "app.scss"), { loadPaths: [join(process.cwd(), "node_modules")], quietDeps: true, silenceDeprecations: ["import", "global-builtin", "color-functions", "mixed-decls"], logger: sass.Logger.silent }).css;
  };

  it("every look and motion level makes valid CSS and SCSS", () => {
    for (const look of ["classic", "modern", "soft", "bold"] as const)
      for (const motion of ["off", "subtle", "lively"] as const) {
        const t = theme({ look, motion });
        expect(() => postcss.parse(themeCss(t))).not.toThrow();
        const out = compile(t);
        // The look and motion come after Bootstrap's own rules, so they win.
        expect(out.lastIndexOf("--pt-motion-fast")).toBeGreaterThan(out.indexOf(".btn {"));
        if (motion !== "off") expect(out).toContain("@keyframes pt-fade");
      }
  }, 60000);

  it("motion settings become variables, and the switches add or leave out their rules", () => {
    const d = decls(themeCss(theme({ motion: "lively" })));
    expect(d.get(":root|--pt-motion-fast")).toBe("160ms");
    expect(d.get(":root|--pt-press-scale")).toBe("0.95");
    expect(d.get(".btn:active:not(:disabled)|transform")).toBe("scale(var(--pt-press-scale))");
    expect(d.get(".pt-card-link:hover|transform")).toBe("translateY(calc(-1 * var(--pt-lift)))");
    expect(d.get(".alert|animation")).toContain("pt-enter");
    const quiet = themeCss(theme({ motionPress: false, motionLift: false, motionAnimate: false }));
    expect(quiet).not.toContain(".btn:active:not(:disabled)");
    expect(quiet).not.toContain("var(--pt-lift)))"); // no lift rule (reduce motion still lists the class)
    expect(quiet).not.toContain("@keyframes pt-enter");
    // Off turns Bootstrap's own transitions off too.
    expect(decls(themeCss(theme({ motion: "off" }))).get(".fade, .collapsing, .modal .modal-dialog, .offcanvas, .btn, .form-control, .form-select, .form-check-input|transition")).toBe("none !important");
  });

  it("respects reduce motion, and the preview can act as such a device", () => {
    const css = themeCss(theme());
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*transform: none !important;/);
    expect(themeCss(theme(), { previewReduce: true })).toContain("Preview only: acting as a device that asks for less motion.");
    expect(css).not.toContain("Preview only");
  });

  it("each look sets its own shapes and rules", () => {
    expect(decls(themeCss(theme({ look: "bold", shadow: "subtle" }))).get(`${ROOT}|--pt-shadow`)).toBe("3px 3px 0 var(--bs-border-color)");
    expect(decls(themeCss(theme({ look: "soft", shadow: "subtle" }))).get(`${ROOT}|--pt-shadow`)).toContain("rgba(var(--bs-primary-rgb)");
    expect(themeCss(theme({ look: "modern" }))).toContain("box-shadow: var(--pt-ring);");
    expect(themeCss(theme({ look: "soft" }))).toContain("background-color: var(--pt-field-bg);");
    expect(themeCss(theme({ look: "bold" }))).toContain("transform: translate(2px, 2px);");
    const classic = themeCss(theme({ look: "classic" }));
    expect(classic).toContain("Bootstrap's own look: no extra rules.");
    expect(classic).not.toContain("--pt-heading-tracking");
    // Bold draws borders in the text colour; Modern tints them with the brand.
    const bold = decls(themeCss(theme({ look: "bold" })));
    expect(bold.get(`${ROOT}|--bs-border-color`)).toBe(bold.get(`${ROOT}|--bs-body-color`));
    expect(decls(themeCss(theme({ look: "modern" }))).get(`${ROOT}|--bs-border-color`)).not.toBe(decls(themeCss(theme({ look: "classic" }))).get(`${ROOT}|--bs-border-color`));
  });

  it("older saved themes get the default look and motion; bad values are dropped", () => {
    const t = withKit({ name: "Old", brand: "#2563eb", neutral: "slate", radius: 0.25, font: "inter" });
    expect(t.kit.look).toBe("modern");
    expect(t.kit.motion).toBe("subtle");
    const bad = withKit({ ...t, kit: { ...t.kit, look: "flashy" as never, motion: "crazy" as never } });
    expect(bad.kit.look).toBe("modern");
    expect(bad.kit.motion).toBe("subtle");
  });
});

describe("readability", () => {
  it("checks body text, grey text, links and every button in both modes", () => {
    const list = checks(theme());
    expect(list).toHaveLength(3 + 8 + 4);
    expect(list.every((c) => c.ratio > 1)).toBe(true);
  });

  it("finds the template's hard-to-read body text and fixes it", () => {
    const t = templateTheme();
    expect(textNeedsFix(t)).toBe(true);
    const before = checks(t).find((c) => c.label === "Body text" && c.mode === "light")!;
    expect(before.ratio).toBeLessThan(4.5);
    t.kit.fixText = true;
    for (const c of checks(t).filter((x) => x.label === "Body text" || x.label === "Grey text")) expect(c.ratio).toBeGreaterThanOrEqual(4.5);
    expect(themeCss(t)).toMatch(/--bs-body-color: #[0-9a-f]{6} !important;/);
  });
});

describe("kit files", () => {
  const paths = (t: StudioTheme) => kitFiles(t).map((f) => f.path);

  it("puts files where each kind of project expects them", () => {
    const vite = paths(theme({ project: "vite" }));
    expect(vite).toContain("resources/sass/purpletab/_tokens.scss");
    expect(vite).toContain("resources/sass/purpletab/_theme.scss");
    expect(vite).toContain("resources/views/components/ui/layout.blade.php");
    expect(vite.filter((p) => p.startsWith("resources/views/components/ui/"))).toHaveLength(COMPONENTS.length);
    expect(vite).toEqual(expect.arrayContaining(["resources/views/purpletab/styleguide.blade.php", "routes/purpletab.php", "purpletab-theme.json", "PURPLETAB-INSTALL.md"]));

    expect(paths(theme({ project: "cdn" }))).toContain("public/css/purpletab-theme.css");
    const html = paths(theme({ project: "html" }));
    expect(html).toContain("css/purpletab-theme.css");
    expect(html).toContain("styleguide.html");
    expect(html.filter((p) => p.startsWith("snippets/"))).toHaveLength(COMPONENTS.length);
    expect(paths(theme({ project: "other" }))).toEqual([]);

    const tpl = templateTheme();
    tpl.kit.tplPath = "assets/css/styles.css";
    const tp = paths(tpl);
    expect(tp).toContain("public/assets/css/purpletab-theme.css");
    expect(tp).not.toContain("resources/views/components/ui/layout.blade.php");
    expect(tp).not.toContain("resources/views/components/ui/auth-layout.blade.php");
    expect(tp.filter((p) => p.startsWith("resources/views/components/ui/"))).toHaveLength(COMPONENTS.filter((c) => !c.layoutOnly).length);
  });

  it("components contain no colours or sizes, only classes", () => {
    for (const c of COMPONENTS.filter((x) => x.source)) {
      expect(c.source).not.toMatch(/#[0-9a-f]{3,6}\b/i);
      // The only inline style allowed is a progress bar's width, which is data, not a design choice.
      expect(c.source.replace('style="width: {{ $percent }}%"', "")).not.toMatch(/style=/);
      expect(c.source).not.toMatch(/\d+px/);
    }
  });

  it("every component has a category, examples with Blade and HTML, and unique ids", () => {
    const colors = defaultKit("#7c3aed").palette.map((c) => c.name);
    expect(new Set(COMPONENTS.map((c) => c.id)).size).toBe(COMPONENTS.length);
    expect(COMPONENTS.length).toBeGreaterThanOrEqual(45);
    for (const c of COMPONENTS) {
      expect(CATEGORIES.some((cat) => cat.id === c.category)).toBe(true);
      const ex = c.examples(colors);
      expect(ex.length).toBeGreaterThan(0);
      for (const e of ex) {
        expect(e.blade).toContain(`<${c.tag}`);
        expect(e.html.trim()).toMatch(/^</);
      }
      if (!c.layoutOnly) expect(c.source).toMatch(/^\{\{-- /);
    }
    // Every x-ui tag used anywhere exists.
    const tags = new Set(COMPONENTS.map((c) => c.tag));
    const used = COMPONENTS.flatMap((c) => [c.source, c.usage ?? "", ...c.examples(colors).flatMap((e) => [e.blade, e.live ?? ""])].join("\n").match(/<x-ui\.[\w-]+/g) ?? []);
    for (const u of used) expect(tags.has(u.slice(1))).toBe(true);
  });

  it("the style guide has a menu, copy buttons, the colour classes and every component", () => {
    const sg = kitFiles(theme({ project: "vite" })).find((f) => f.path === "resources/views/purpletab/styleguide.blade.php")!.data as string;
    for (const c of COMPONENTS) expect(sg).toContain(`id="${c.id}"`);
    expect(sg).toContain('id="sg-search"');
    expect(sg).toContain('data-sg-copy="btn-primary"');
    expect(sg).toContain("<x-ui.input name=\"sg_name\"");
    // Code examples are shown, not run: Blade sees them as text.
    expect(sg).toMatch(/@verbatim&lt;x-ui\.button/);
    const html = kitFiles(theme({ project: "html" })).find((f) => f.path === "styleguide.html")!.data as string;
    expect(html).not.toContain("<x-ui.");
    expect(html).toContain('class="form-check form-switch"');
  });

  it("the /styleguide route opens in the local and dev environments only", () => {
    const route = kitFiles(theme({ project: "vite" })).find((f) => f.path === "routes/purpletab.php")!.data as string;
    expect(route).toContain("if (app()->environment(['local', 'dev'])) {");
    expect(route).toContain("Route::middleware('web')");
  });

  it("the tooltip look is in both kinds of theme file", () => {
    expect(themeCss(theme())).toContain(".pt-tooltip::after");
    expect(THEME_SCSS).toContain(".pt-tooltip::after");
  });

  it("phase 2 parts: sort links, form items, the login page and the extra styles", () => {
    const table = COMPONENTS.find((c) => c.id === "table")!.source;
    expect(table).toContain("request()->fullUrlWithQuery(['sort' => $key, 'direction' => $next, 'page' => null])");
    expect(table).toContain("aria-sort=");
    const item = COMPONENTS.find((c) => c.id === "dropdown-item")!.source;
    expect(item).toContain("@csrf");
    expect(item).toContain("@method($method)");
    expect(COMPONENTS.find((c) => c.id === "confirm-delete")!.source).toContain("@method('DELETE')");
    const files = kitFiles(theme({ project: "cdn" }));
    const auth = files.find((f) => f.path === "resources/views/components/ui/auth-layout.blade.php")!.data as string;
    expect(auth).toContain("{{ asset('css/purpletab-theme.css') }}");
    expect(auth).toContain("<x-ui.card :title=\"$heading\">");
    for (const cls of [".pt-avatar", ".pt-timeline-dot", ".pt-progress-sm", ".pt-tooltip::after"]) {
      expect(themeCss(theme())).toContain(cls);
      expect(THEME_SCSS).toContain(cls);
    }
  });

  it("inline scripts escape ids for JavaScript and don't trip over document.URL", () => {
    const file = COMPONENTS.find((c) => c.id === "file")!.source;
    // In an onchange attribute, a bare URL means document.URL (a string), so it must be window.URL.
    expect(file).toContain("window.URL.createObjectURL");
    expect(file).toContain("\\Illuminate\\Support\\Js::from($id . '-preview')");
    expect(COMPONENTS.find((c) => c.id === "range")!.source).toContain("\\Illuminate\\Support\\Js::from($id . '-value')");
  });

  it("the template style guide loads the template's CSS, then the theme", () => {
    const t = templateTheme();
    t.kit.tplPath = "theme/css/app.min.css";
    const sg = kitFiles(t).find((f) => f.path === "resources/views/purpletab/styleguide.blade.php")!.data as string;
    expect(sg).toContain("{{ asset('theme/css/app.min.css') }}");
    expect(sg).toContain("{{ asset('theme/css/purpletab-theme.css') }}");
    expect(sg.indexOf("app.min.css")).toBeLessThan(sg.indexOf("purpletab-theme.css"));
    expect(sg).not.toContain("<x-ui.layout");
  });

  it("includes uploaded font files when they are available", () => {
    const t = theme({ project: "vite", fontSource: "upload", customFont: { family: "Satoshi", faces: [{ file: "Satoshi-Regular.woff2", weight: 400, style: "normal" }] } });
    const files = kitFiles(t, new Map([["Satoshi-Regular.woff2", new ArrayBuffer(4)]]));
    expect(files.map((f) => f.path)).toContain("public/fonts/Satoshi-Regular.woff2");
  });

  it("the install guide lists the kit and the steps for the project", () => {
    const t = templateTheme();
    const md = installMarkdown(t, ["a.css"]);
    expect(md).toContain("## 3. Turn off the template's colour switcher");
    expect(md).toContain('data-color-theme="Ocean_Theme"');
    expect(guideSteps(theme({ project: "vite", fontSource: "builtin" }))[1].code!.body).toContain("+ @import url('https://fonts.bunny.net/css?family=figtree:400,500,600,700');");
  });

  it("draws a folder tree", () => {
    expect(treeLines(["a/b.txt", "a/c/d.txt", "e.txt"]).map((l) => l.text)).toEqual(["├─ a/", "│  ├─ c/", "│  │  └─ d.txt", "│  └─ b.txt", "└─ e.txt"]);
  });
});

describe("saving and importing", () => {
  it("turns a theme saved before the kit existed into a full theme", () => {
    const t = withKit({ name: "Old", brand: "#2563eb", neutral: "slate", radius: 0.25, font: "inter" });
    expect(t.kit.palette[0]).toEqual({ name: "primary", hex: "#2563eb", def: null });
    expect(t.kit.preset).toBe("soft");
    expect(radii(t.kit).input).toBe(4);
  });

  it("round-trips through purpletab-theme.json and ignores broken entries", () => {
    const t = theme({ palette: [...defaultKit("#7c3aed").palette, { name: "brand-2", hex: "#0ea5e9", def: null, custom: true }] });
    const back = readThemeJson(themeJson(t))!;
    expect(back.kit.palette.map((c) => c.name)).toContain("brand-2");
    expect(back.brand).toBe("#7c3aed");
    expect(readThemeJson("{}")).toBeNull();
    expect(readThemeJson("not json")).toBeNull();
    const bad = JSON.parse(themeJson(t));
    bad.theme.kit.palette.push({ name: "<script>", hex: "red" });
    bad.theme.kit.tplPath = "../../etc/passwd";
    const safe = readThemeJson(JSON.stringify(bad))!;
    expect(safe.kit.palette.some((c) => c.name === "<script>")).toBe(false);
    expect(safe.kit.tplPath).toBe("assets/css/styles.css");
    // ".." inside an otherwise plain-looking path would put a file outside the project when the kit is unzipped.
    for (const p of ["assets/../../x.css", "/abs/x.css", "a//b.css", "a\\b.css", "x.css'); evil('.css"]) {
      expect(withKit({ ...t, kit: { ...t.kit, tplPath: p } }).kit.tplPath).toBe("assets/css/styles.css");
    }
    expect(withKit({ ...t, kit: { ...t.kit, tplPath: "theme/dist/css/app.min.css" } }).kit.tplPath).toBe("theme/dist/css/app.min.css");
    // Saved themes go through the same checks.
    expect(withKit({ ...t, kit: { ...t.kit, palette: [...t.kit.palette, { name: "x;}", hex: "#000000", def: null }] } }).kit.palette.some((c) => c.name === "x;}")).toBe(false);
  });

  it("a crafted purpletab-theme.json can't add code to the generated files", () => {
    const t = theme({});
    const bad = JSON.parse(themeJson(t));
    bad.theme.name = "Shop\n@import 'https://evil.example/x';";
    bad.theme.kit.weight = "700; @import 'https://evil.example/y'";
    bad.theme.kit.size = "15px}body{display:none";
    bad.theme.kit.shadow = "huge";
    bad.theme.kit.fontSource = "upload";
    bad.theme.kit.customFont = { family: "X';}@import 'https://evil.example/z", faces: [{ file: "../../x.woff2", weight: 400, style: "normal" }] };
    const safe = readThemeJson(JSON.stringify(bad))!;
    expect(safe.name).not.toContain("\n");
    expect(safe.kit.weight).toBe(600);
    expect(safe.kit.size).toBe(15);
    expect(safe.kit.shadow).toBe("subtle");
    expect(safe.kit.customFont).toBeNull();
    expect(safe.kit.fontSource).toBe("builtin");
    for (const target of ["vite", "cdn", "html"] as const) {
      const files = kitFiles({ ...safe, kit: { ...safe.kit, project: target } });
      for (const f of files) {
        expect(f.path).not.toContain("..");
        // The name may appear inside a one-line comment, but never as code.
        if (typeof f.data === "string" && /\.(s?css)$/.test(f.path)) {
          expect(f.data).not.toMatch(/^\s*@import[^\n]*evil/m);
          const code = f.data.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
          expect(code).not.toContain("evil.example");
        }
      }
    }
    // A template with a font stack that would break out of the CSS value is dropped.
    bad.theme.kit = { ...bad.theme.kit, base: "template", tpl: { ...parseTemplate(FIXTURE, "styles.css"), font: { name: "x", stack: "x;}*{color:red", remote: false } } };
    expect(readThemeJson(JSON.stringify(bad))!.kit.tpl!.font).toBeNull();
  });

  it("the other exporters use an uploaded font", () => {
    const t = theme({ fontSource: "upload", customFont: { family: "Satoshi", faces: [] } });
    expect(getExporter("tailwind3").build(legacyTheme(t))).toContain('"Satoshi"');
    expect(getExporter("flutter").build(legacyTheme(t))).toContain("fontFamily: 'Satoshi'");
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
  });
});
