import { describe, expect, it } from "vitest";
import { hexToRgb, hslToRgb, hsvToRgb, parseColour, rgbToHex, rgbToHsl, rgbToHsv } from "./colour-convert";

describe("colour conversions", () => {
  it("round-trips hex through HSV and HSL", () => {
    for (const hex of ["#7c3aed", "#000000", "#ffffff", "#16a34a", "#d97706", "#64748b", "#0891b2"]) {
      expect(rgbToHex(...hsvToRgb(...rgbToHsv(...hexToRgb(hex))))).toBe(hex);
      // HSL is rounded to whole numbers, so allow a step either way.
      const back = hexToRgb(rgbToHex(...hslToRgb(...rgbToHsl(...hexToRgb(hex)))));
      hexToRgb(hex).forEach((v, i) => expect(Math.abs(v - back[i])).toBeLessThanOrEqual(3));
    }
  });

  it("reads what people type or paste", () => {
    expect(parseColour("#7C3AED")).toBe("#7c3aed");
    expect(parseColour("7c3aed")).toBe("#7c3aed");
    expect(parseColour("#fa0")).toBe("#ffaa00");
    expect(parseColour("rgb(124, 58, 237)")).toBe("#7c3aed");
    expect(parseColour("rgb(124 58 237 / 50%)")).toBe("#7c3aed");
    expect(parseColour("hsl(0 100% 50%)")).toBe("#ff0000");
    expect(parseColour("hsl(120deg, 100%, 25%)")).toBe("#008000");
    expect(parseColour("rgb(300, 0, 0)")).toBeNull();
    expect(parseColour("purple")).toBeNull();
    expect(parseColour("#12345")).toBeNull();
  });
});
