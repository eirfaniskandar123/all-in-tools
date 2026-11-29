import { describe, expect, it } from "vitest";
import { CATEGORIES, LIVE_TOOLS, PLANNED_TOOLS, TOOLS, getTool } from "./registry";

describe("tool registry", () => {
  it("has unique slugs that are safe in URLs", () => {
    const slugs = TOOLS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
  });

  it("puts every tool in a known category", () => {
    const ids = new Set(CATEGORIES.map((c) => c.id));
    for (const t of TOOLS) expect(ids.has(t.category)).toBe(true);
  });

  it("gives every live tool page a title and description", () => {
    for (const t of LIVE_TOOLS) {
      expect(t.title, t.slug).toBeTruthy();
      expect(t.description, t.slug).toBeTruthy();
    }
  });

  it("only features live tools in the mega menu", () => {
    for (const c of CATEGORIES) expect(getTool(c.featured)?.status).toBe("live");
  });

  it("only suggests live tools in Continue with", () => {
    for (const t of TOOLS) for (const n of t.next ?? []) expect(getTool(n)?.status, `${t.slug} → ${n}`).toBe("live");
  });

  it("never shows planned tools on the site", () => {
    expect(TOOLS.every((t) => t.status === "live")).toBe(true);
    expect(PLANNED_TOOLS).toHaveLength(12);
    for (const p of PLANNED_TOOLS) expect(getTool(p.slug)).toBeUndefined();
  });

  it("ships the Phase 1 set", () => {
    expect(LIVE_TOOLS.map((t) => t.slug).sort()).toEqual(
      [
        "compress-image",
        "resize-image",
        "crop-image",
        "convert-to-jpg",
        "convert-to-png",
        "convert-to-webp",
        "svg-to-png",
        "rotate-image",
        "remove-metadata",
        "icon-refactor",
        "theme-studio",
        "image-to-base64",
      ].sort(),
    );
  });
});
