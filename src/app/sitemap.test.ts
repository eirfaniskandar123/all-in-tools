import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists every page once", () => {
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.some((u) => u.endsWith("/components"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/icons"))).toBe(true);
  });
});
