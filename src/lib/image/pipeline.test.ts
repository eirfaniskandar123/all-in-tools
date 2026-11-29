import { describe, expect, it } from "vitest";
import { planGeometry, resolveMime } from "./pipeline";
import type { ImageJob } from "./types";

const base: ImageJob = { format: "same", quality: 0.9 };

describe("resolveMime", () => {
  it("keeps JPG, PNG and WebP when the format is Same", () => {
    expect(resolveMime(base, "image/jpeg")).toBe("image/jpeg");
    expect(resolveMime(base, "image/webp")).toBe("image/webp");
  });
  it("turns other inputs into PNG", () => {
    expect(resolveMime(base, "image/svg+xml")).toBe("image/png");
    expect(resolveMime(base, "image/gif")).toBe("image/png");
  });
  it("uses the requested format", () => {
    expect(resolveMime({ ...base, format: "image/webp" }, "image/png")).toBe("image/webp");
  });
});

describe("planGeometry", () => {
  it("leaves the size alone with no steps", () => {
    const g = planGeometry(1200, 800, base);
    expect([g.outW, g.outH]).toEqual([1200, 800]);
  });

  it("crops a landscape image to a centred square", () => {
    const g = planGeometry(1200, 800, { ...base, crop: { ratio: 1, anchorX: 0.5, anchorY: 0.5 } });
    expect([g.sx, g.sy, g.sw, g.sh]).toEqual([200, 0, 800, 800]);
  });

  it("keeps the left side when anchored left", () => {
    const g = planGeometry(1200, 800, { ...base, crop: { ratio: 1, anchorX: 0, anchorY: 0.5 } });
    expect(g.sx).toBe(0);
  });

  it("fits inside a width while keeping the ratio", () => {
    const g = planGeometry(1200, 800, { ...base, resize: { width: 600, keepRatio: true, allowUpscale: false } });
    expect([g.outW, g.outH]).toEqual([600, 400]);
  });

  it("does not enlarge unless allowed", () => {
    const g = planGeometry(400, 200, { ...base, resize: { width: 800, keepRatio: true, allowUpscale: false } });
    expect([g.outW, g.outH]).toEqual([400, 200]);
    const up = planGeometry(400, 200, { ...base, resize: { width: 800, keepRatio: true, allowUpscale: true } });
    expect([up.outW, up.outH]).toEqual([800, 400]);
  });

  it("stretches to exact pixels when keepRatio is off", () => {
    const g = planGeometry(1200, 800, { ...base, resize: { width: 100, height: 100, keepRatio: false, allowUpscale: true } });
    expect([g.outW, g.outH]).toEqual([100, 100]);
  });

  it("scales by percentage", () => {
    const g = planGeometry(1000, 500, { ...base, resize: { percent: 50, keepRatio: true, allowUpscale: true } });
    expect([g.outW, g.outH]).toEqual([500, 250]);
  });

  it("swaps width and height for a quarter turn", () => {
    const g = planGeometry(1200, 800, { ...base, rotate: 90 });
    expect([g.outW, g.outH]).toEqual([800, 1200]);
    expect([g.drawW, g.drawH]).toEqual([1200, 800]);
  });

  it("applies resize after rotation", () => {
    const g = planGeometry(1200, 800, { ...base, rotate: 90, resize: { width: 400, keepRatio: true, allowUpscale: false } });
    expect([g.outW, g.outH]).toEqual([400, 600]);
  });
});
