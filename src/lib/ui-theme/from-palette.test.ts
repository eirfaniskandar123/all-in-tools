import { describe, expect, it } from "vitest";
import { freeName, hueName, isHueName, mainIndex, themeFromPalette } from "./from-palette";
import { DEFAULT_UI, MAX_EXTRA_COLORS, cleanSettings, colorNameProblem } from "./settings";

describe("a theme from a palette", () => {
  it("names colours after their hue, with paper, ink and gray for the neutrals", () => {
    expect(hueName("#2563eb")).toBe("blue");
    expect(hueName("#dc2626")).toBe("red");
    expect(hueName("#0d9488")).toBe("teal");
    expect(hueName("#f59e0b")).toBe("amber");
    expect(hueName("#db2777")).toBe("pink");
    expect(hueName("#7c3aed")).toBe("violet");
    expect(hueName("#fafafa")).toBe("paper");
    expect(hueName("#111111")).toBe("ink");
    expect(hueName("#71717a")).toBe("gray");
  });

  it("picks the biggest clearly coloured one as the main colour, not a white background", () => {
    const list = [
      { hex: "#ffffff", share: 0.6 },
      { hex: "#2563eb", share: 0.25 },
      { hex: "#f97316", share: 0.1 },
      { hex: "#111111", share: 0.05 },
    ];
    expect(mainIndex(list)).toBe(1);
    // Only neutrals: the most colourful one.
    expect(mainIndex([{ hex: "#ffffff", share: 0.7 }, { hex: "#6b7280", share: 0.3 }])).toBe(1);
  });

  it("makes the rest your own colours, with names the theme accepts", () => {
    const list = ["#ffffff", "#2563eb", "#1d4ed8", "#f97316", "#111111"].map((hex, i) => ({ hex, share: [0.4, 0.3, 0.15, 0.1, 0.05][i] }));
    const t = themeFromPalette(list);
    expect(t.colors.primary).toBe("#2563eb");
    expect(t.colors.danger).toBe(DEFAULT_UI.colors.danger);
    expect(t.extraColors).toEqual([
      { name: "paper", hex: "#ffffff" },
      { name: "blue", hex: "#1d4ed8" },
      { name: "orange", hex: "#f97316" },
      { name: "ink", hex: "#111111" },
    ]);
    // It survives cleanSettings unchanged.
    expect(cleanSettings({ ...DEFAULT_UI, ...t }).extraColors).toEqual(t.extraColors);
  });

  it("keeps all twelve colours of the biggest palette, and numbers repeated hues", () => {
    const list = Array.from({ length: 12 }, (_, i) => ({ hex: `#${(0x1d4ed8 + i * 0x020202).toString(16)}`, share: (12 - i) / 78 }));
    const t = themeFromPalette(list);
    expect(t.extraColors).toHaveLength(MAX_EXTRA_COLORS);
    expect(MAX_EXTRA_COLORS).toBe(11);
    const names = t.extraColors.map((c) => c.name);
    expect(new Set(names).size).toBe(11);
    names.forEach((n, i) => expect(colorNameProblem(n, names.filter((_, j) => j !== i))).toBeNull());
    expect(cleanSettings({ ...DEFAULT_UI, ...t }).extraColors).toHaveLength(11);
  });

  it("free names and hue names", () => {
    expect(freeName("blue", [])).toBe("blue");
    expect(freeName("blue", ["blue", "blue-2"])).toBe("blue-3");
    expect(isHueName("blue-2", "#2563eb")).toBe(true);
    expect(isHueName("accent", "#2563eb")).toBe(false);
  });
});
