import { describe, expect, it } from "vitest";
import { STEPS, buildScale, buildTheme, contrast, importTheme, toHex } from "./palette";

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

