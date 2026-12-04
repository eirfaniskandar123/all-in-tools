import { readFileSync } from "node:fs";
import { join } from "node:path";
import postcss from "postcss";
import { __unstable__loadDesignSystem, compile } from "tailwindcss";
import { describe, expect, it } from "vitest";
import { fontImport, readFlavour, readSettings, uiCss } from "./css";
import { DEFAULT_UI, cleanSettings, type UiSettings } from "./settings";
import { toTailwind } from "./tailwind";

/** Load Tailwind's own CSS from node_modules, as a bundler would. */
const loadStylesheet = async (id: string, base: string) => {
  const path = id === "tailwindcss" ? join(process.cwd(), "node_modules", "tailwindcss", "index.css") : join(base, id);
  return { path, base, content: readFileSync(path, "utf8") };
};
export const twEntry = (s: UiSettings) => `@import "tailwindcss";\n${uiCss(s, "tailwind")}`;
export const twDesign = (s: UiSettings) => __unstable__loadDesignSystem(twEntry(s), { base: process.cwd(), loadStylesheet });

const CUSTOM = cleanSettings({ ...DEFAULT_UI, font: "inter", breakpointPreset: "custom", breakpoints: { sm: 500, md: 700, lg: 900, xl: 1100, xxl: 1300 }, dark: "device" });

describe("ui.css for Tailwind v4", () => {
  it("compiles, and every token and helper is a working utility", async () => {
    const ds = await twDesign(DEFAULT_UI);
    const classes = [
      "bg-ui-primary",
      "bg-ui-primary-700",
      "text-ui-on-primary",
      "hover:bg-ui-primary-hover",
      "bg-ui-danger-soft",
      "hover:bg-ui-danger-soft-hover",
      "text-ui-danger-text",
      "border-ui-primary-line",
      "bg-ui-info-wash",
      "border-ui-info-edge",
      "hover:bg-ui-success-tint",
      "bg-ui-bg",
      "bg-ui-surface",
      "text-ui-text",
      "text-ui-muted",
      "border-ui-border",
      "bg-ui-field",
      "hover:bg-ui-hover",
      "rounded-ui",
      "rounded-ui-card",
      "rounded-ui-badge",
      "shadow-ui",
      "shadow-ui-raised",
      "h-ui-md",
      "px-ui-pad-md",
      "p-ui-card",
      "gap-ui-gap",
      "text-ui-sm",
      "font-ui",
      "font-ui-head",
      "tracking-ui",
      "ease-ui",
      "focus-visible:ring-ui",
      "focus:ring-ui-field",
      "active:press-ui",
      "transition-ui",
      "border-ui",
      "border-ui-min",
      "disabled:opacity-ui-disabled",
      "animate-ui-enter",
      "bg-ui-primary/50",
    ];
    const css = ds.candidatesToCss(classes);
    expect(classes.filter((_, i) => !css[i])).toEqual([]);
    // Tokens read the variables, so dark sections and a new ui.css change them.
    expect(css[0]).toContain("var(--ui-primary)");
  });

  it("md: uses the theme's widths when they differ from Tailwind's, and leaves Tailwind's alone otherwise", async () => {
    const custom = (await compile(twEntry(CUSTOM), { base: process.cwd(), loadStylesheet })).build(["md:flex"]);
    expect(custom).toMatch(/@media \(width >= 43\.75rem\)/);
    const tw = cleanSettings({ ...DEFAULT_UI, breakpointPreset: "tailwind" });
    expect(uiCss(tw, "tailwind")).not.toContain("--breakpoint-");
    expect(uiCss(DEFAULT_UI, "tailwind")).toContain("--breakpoint-sm: 36rem;");
  });

  it("has no remote @import (it would land after Tailwind's CSS); the header says where the font line goes", () => {
    const css = uiCss(CUSTOM, "tailwind");
    expect(css).not.toMatch(/^@import/m);
    expect(css).toContain(`@import url("${fontImport(CUSTOM)}"); before @import "tailwindcss"`);
  });

  it("keeps the settings, says it's the Tailwind file, and adds .dark to dark mode", () => {
    const css = uiCss(CUSTOM, "tailwind");
    expect(readSettings(css)).toEqual(CUSTOM);
    expect(readFlavour(css)).toBe("tailwind");
    expect(readFlavour(uiCss(CUSTOM))).toBe("bootstrap");
    expect(css).toContain('[data-theme="dark"],\n.dark {');
  });

  it("only adds ui- things: tokens, helpers and the component layer", () => {
    const root = postcss.parse(uiCss(CUSTOM, "tailwind"));
    const bad: string[] = [];
    root.walkAtRules((a) => {
      if (!["theme", "utility", "layer", "media", "keyframes", "container", "supports"].includes(a.name)) bad.push(`@${a.name}`);
      if (a.name === "utility" && !/-ui($|-)/.test(a.params)) bad.push(`@utility ${a.params}`);
      if (a.name === "layer" && a.params !== "components") bad.push(`@layer ${a.params}`);
      if (a.name === "theme")
        a.walkDecls((d) => {
          if (!/^--(color|radius|shadow|spacing|font|font-weight|text|tracking|ease)-ui(-|$)|^--breakpoint-/.test(d.prop)) bad.push(d.prop);
        });
    });
    root.walkRules((r) => {
      const inKeyframes = r.parent?.type === "atrule" && (r.parent as postcss.AtRule).name === "keyframes";
      if (inKeyframes) return;
      const ok = r.selectors.every((sel) => /\.([a-z]+\\:)?ui-[a-z]|\[data-ui-[a-z]/.test(sel) || /^(:root|\[data-(bs-)?theme="(light|dark)"\]|\.dark)/.test(sel));
      if (!ok) bad.push(r.selector);
    });
    expect(bad).toEqual([]);
  });

  it("the ui- components sit in a layer, so Tailwind utilities on the same element win", async () => {
    const out = (await compile(twEntry(DEFAULT_UI), { base: process.cwd(), loadStylesheet })).build(["rounded-none"]);
    expect(out).toMatch(/@layer components\s*\{[\s\S]*\.ui-btn \{/);
    expect(out).toMatch(/@layer utilities\s*\{[\s\S]*\.rounded-none/);
  });
});

describe("your own colours in Tailwind", () => {
  it("become working utilities, and library code with them converts", async () => {
    const s = cleanSettings({ ...DEFAULT_UI, extraColors: [{ name: "accent", hex: "#db2777" }, { name: "brand-2", hex: "#0d9488" }] });
    const ds = await twDesign(s);
    const classes = ["bg-ui-accent", "bg-ui-accent-700", "text-ui-on-accent", "hover:bg-ui-accent-hover", "bg-ui-brand-2-soft", "text-ui-brand-2-text"];
    const css = ds.candidatesToCss(classes);
    classes.forEach((c, i) => expect(css[i], c).toBeTruthy());
    const html = toTailwind('<button class="ui-btn ui-btn-accent">Go</button> <span class="ui-badge ui-badge-brand-2-700">New</span> <p class="ui-text-accent">Hi</p>');
    expect(html).toContain("bg-ui-accent ");
    expect(html).toContain("text-ui-on-accent");
    expect(html).toContain("text-ui-brand-2-text");
    expect(html).toContain("text-ui-accent-text");
    // No ui- class is left over (ui- inside a Tailwind class like bg-ui-accent is fine).
    expect(html).not.toMatch(/class="(?:[^"]*\s)?ui-(btn|badge|text)-/);
  });
});
