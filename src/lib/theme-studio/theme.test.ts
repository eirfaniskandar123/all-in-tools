import { describe, expect, it } from "vitest";
import { EXPORTERS } from "./exporters";
import { STEPS, buildScale, buildTheme, contrast, importTheme, toHex } from "./palette";

const theme = buildTheme({ name: "Test", brand: "#7c3aed", neutral: "zinc", radius: 0.5, font: "geist" });

describe("palette", () => {
  it("keeps the brand colour as step 500", () => {
    expect(buildScale("#7c3aed")["500"]).toBe("#7c3aed");
  });

  it("makes steps go from light to dark", () => {
    const s = buildScale("#2563eb");
    const lum = (hex: string) => contrast(hex, "#000000");
    for (let i = 1; i < STEPS.length; i++) expect(lum(s[STEPS[i]])).toBeLessThan(lum(s[STEPS[i - 1]]));
  });

  it("picks readable button text in both modes", () => {
    for (const brand of ["#7c3aed", "#d97706", "#0d9488", "#e11d48"]) {
      const t = buildTheme({ name: "x", brand, neutral: "slate", radius: 0.5, font: "inter" });
      expect(contrast(t.light.primary, t.light.primaryForeground)).toBeGreaterThanOrEqual(3);
      expect(contrast(t.dark.primary, t.dark.primaryForeground)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("reads any CSS colour", () => {
    expect(toHex("rgb(124, 58, 237)")).toBe("#7c3aed");
    expect(toHex("not a colour")).toBeNull();
  });
});

describe("importTheme", () => {
  it("reads CSS variables", () => {
    expect(importTheme(":root { --primary: #2563eb; --radius: 0.75rem; }")).toEqual({ brand: "#2563eb", radius: 0.75 });
  });
  it("reads Bootstrap SCSS", () => {
    expect(importTheme("$primary: #0d9488;\n$border-radius: .25rem;")?.brand).toBe("#0d9488");
  });
  it("reads Flutter", () => {
    expect(importTheme("primary: Color(0xFFE11D48),")?.brand).toBe("#e11d48");
  });
  it("returns null with no colour", () => {
    expect(importTheme("hello")).toBeNull();
  });
});

describe("exporters", () => {
  it("has 12 targets across web, data and mobile", () => {
    expect(EXPORTERS).toHaveLength(12);
    expect(new Set(EXPORTERS.map((e) => e.group))).toEqual(new Set(["Web", "Data", "Mobile"]));
  });

  for (const e of EXPORTERS) {
    it(`${e.label} includes the brand colour`, () => {
      const code = e.build(theme);
      expect(code.length).toBeGreaterThan(100);
      expect(code.toLowerCase()).toMatch(/7c3aed|oklch\(/);
    });
  }

  it("design tokens are valid JSON", () => {
    const json = JSON.parse(EXPORTERS.find((e) => e.id === "json")!.build(theme));
    expect(json.brand["500"].$value).toBe("#7c3aed");
    expect(json.dark.primary.$type).toBe("color");
  });

  it("Bootstrap SCSS sets $primary and imports Bootstrap", () => {
    const code = EXPORTERS.find((e) => e.id === "bootstrap-scss")!.build(theme);
    expect(code).toContain("$primary: #7c3aed;");
    expect(code).toContain('@import "bootstrap/scss/bootstrap";');
  });

  it("Bootstrap CSS sets light and dark variables and button colours", () => {
    const code = EXPORTERS.find((e) => e.id === "bootstrap-css")!.build(theme);
    expect(code).toContain("--bs-primary-rgb: 124, 58, 237;");
    expect(code).toContain('[data-bs-theme="dark"]');
    expect(code).toContain(".btn-primary {");
  });

  it("Tailwind v4 defines the brand scale and semantic colours", () => {
    const code = EXPORTERS.find((e) => e.id === "tailwind4")!.build(theme);
    expect(code).toContain("--color-brand-500: #7c3aed;");
    expect(code).toContain("--color-primary: var(--primary);");
  });

  it("Tailwind v3 exports a config object", () => {
    const code = EXPORTERS.find((e) => e.id === "tailwind3")!.build(theme);
    expect(code).toContain("module.exports");
    expect(code).toContain('500: "#7c3aed"');
  });
});
