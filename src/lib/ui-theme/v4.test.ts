import { readFileSync } from "node:fs";
import { join } from "node:path";
import postcss from "postcss";
import { __unstable__loadDesignSystem } from "tailwindcss";
import { describe, expect, it } from "vitest";
import { readSettings, uiCss } from "./css";
import { DEFAULT_GRADIENT, DEFAULT_UI, cleanSettings, colorNameProblem } from "./settings";
import { RELEASES, UI_VERSION } from "./versions";

const selectors = (css: string) => {
  const out = new Set<string>();
  postcss.parse(css).walkRules((r) => r.selectors.forEach((s) => out.add(s.trim())));
  return out;
};
const loadStylesheet = async (id: string, base: string) => {
  const path = id === "tailwindcss" ? join(process.cwd(), "node_modules", "tailwindcss", "index.css") : join(base, id);
  return { path, base, content: readFileSync(path, "utf8") };
};
const ACCENT = cleanSettings({ ...DEFAULT_UI, extraColors: [{ name: "accent", hex: "#db2777" }] });

describe("gradients (version 4)", () => {
  it("is version 4", () => {
    expect(UI_VERSION).toBe(4);
    expect(RELEASES[0]).toMatchObject({ v: 4, title: "Gradients" });
    expect(uiCss(DEFAULT_UI).split("\n")[0]).toContain("· version 4 ·");
  });

  it("the theme gradient is one class in both files, from the settings", () => {
    for (const flavour of ["bootstrap", "tailwind"] as const) {
      const css = uiCss(ACCENT, flavour);
      const sel = selectors(css);
      for (const s of [".ui-bg-gradient", ".ui-text-gradient", ".ui-bg-gradient-primary", ".ui-bg-gradient-accent"]) expect(sel.has(s), `${flavour} ${s}`).toBe(true);
      expect(css).toContain("--ui-gradient-angle: 135deg;");
      expect(css).toContain("--ui-gradient: linear-gradient(var(--ui-gradient-angle) var(--ui-gradient-space,), var(--ui-primary), var(--ui-primary-800));");
      expect(css).toContain("@supports (background-image: linear-gradient(in oklab, red, blue))");
    }
    const mine = uiCss(cleanSettings({ ...ACCENT, gradient: { from: "success", via: "accent", to: "info-700", angle: 90 } }));
    expect(mine).toContain("--ui-gradient-angle: 90deg;");
    expect(mine).toContain("var(--ui-success), var(--ui-accent), var(--ui-info-700));");
  });

  it("the building blocks are in the Bootstrap file, with screen-size directions, and can be left out", () => {
    const sel = selectors(uiCss(ACCENT));
    for (const s of [
      ".ui-bg-linear-to-r",
      ".ui-bg-linear-to-tl",
      ".ui-bg-linear-45",
      ".ui-bg-radial",
      ".ui-bg-conic",
      ".ui-from-primary",
      ".ui-via-accent-300",
      ".ui-to-transparent",
      ".ui-to-page",
      String.raw`.ui-from-25\%`,
      String.raw`.ui-to-100\%`,
      String.raw`.md\:ui-bg-linear-to-r`,
      ".ui-bg-clip-text",
      ".ui-text-transparent",
    ])
      expect(sel.has(s), s).toBe(true);
    // The parts don't pass down, so a gradient inside a gradient starts fresh.
    expect(uiCss(ACCENT)).toContain('@property --ui-gradient-from {\n  syntax: "*";\n  inherits: false;\n}');

    const off = uiCss({ ...DEFAULT_UI, utilities: { ...DEFAULT_UI.utilities, gradients: false } });
    expect(off).not.toContain(".ui-from-primary");
    expect(off).toContain(".ui-bg-gradient {");
    const noScreens = uiCss({ ...DEFAULT_UI, utilities: { ...DEFAULT_UI.utilities, screens: false } });
    expect(noScreens).toContain(".ui-bg-linear-to-r {");
    expect(noScreens).not.toContain(String.raw`.md\:ui-bg-linear`);
    expect(uiCss(DEFAULT_UI, "tailwind")).not.toContain(".ui-from-");
  });

  it("Tailwind gets the shortcuts as utilities that compile", async () => {
    const css = uiCss(ACCENT, "tailwind");
    for (const u of ["bg-ui-gradient", "text-ui-gradient", "bg-ui-gradient-accent"]) expect(css).toContain(`@utility ${u} {`);
    const ds = await __unstable__loadDesignSystem(`@import "tailwindcss";\n${css}`, { base: process.cwd(), loadStylesheet });
    const out = ds.candidatesToCss(["bg-ui-gradient", "text-ui-gradient", "bg-ui-gradient-accent", "bg-linear-to-r", "from-ui-primary", "to-ui-accent-700"]);
    out.forEach((c, i) => expect(c, String(i)).toBeTruthy());
    expect(out[1]).toContain("background-clip: text");
  });

  it("the gradient setting is checked, and survives the file", () => {
    expect(DEFAULT_UI.gradient).toEqual(DEFAULT_GRADIENT);
    const bad = cleanSettings({ ...ACCENT, gradient: { from: "nope", via: "red;}", to: "primary-801", angle: 33 } });
    expect(bad.gradient).toEqual({ from: "primary", via: "", to: "primary-800", angle: 135 });
    // A colour that's gone falls back.
    expect(cleanSettings({ ...DEFAULT_UI, gradient: { ...DEFAULT_GRADIENT, to: "accent-500" } }).gradient.to).toBe("primary-800");
    const s = cleanSettings({ ...ACCENT, gradient: { from: "accent-300", via: "", to: "primary", angle: 270 } });
    expect(readSettings(uiCss(s))?.gradient).toEqual(s.gradient);
    // Files from before gradients get the default.
    expect(cleanSettings({ ...DEFAULT_UI, gradient: undefined }).gradient).toEqual(DEFAULT_GRADIENT);
  });

  it("the words the gradients use can't be colour names", () => {
    for (const n of ["gradient", "linear", "radial", "conic", "clip"]) expect(colorNameProblem(n), n).toMatch(/already used/);
  });
});
