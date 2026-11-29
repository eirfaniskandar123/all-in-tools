/**
 * Blur & pixelate. Both effects scale a region down and back up:
 * pixelate keeps the hard blocks (no smoothing), blur smooths them in two passes.
 * This works the same in every browser, unlike the canvas `filter` property.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ObscureMode = "pixelate" | "blur";

/** A rectangle from two corner points, clamped to the image. */
export function rectFrom(a: { x: number; y: number }, b: { x: number; y: number }, W: number, H: number): Rect {
  const x0 = Math.max(0, Math.min(a.x, b.x));
  const y0 = Math.max(0, Math.min(a.y, b.y));
  const x1 = Math.min(W, Math.max(a.x, b.x));
  const y1 = Math.min(H, Math.max(a.y, b.y));
  return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
}

/** Block size in pixels for a strength of 1–100, relative to the image so results look alike at any resolution. */
export function blockSize(strength: number, W: number, H: number) {
  return Math.max(2, Math.round((Math.max(W, H) / 400) * (2 + strength * 0.38)));
}

export function obscure(ctx: CanvasRenderingContext2D, r: Rect, mode: ObscureMode, strength: number) {
  if (r.w < 1 || r.h < 1) return;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const block = blockSize(strength, W, H);
  const sw = Math.max(1, Math.round(r.w / block));
  const sh = Math.max(1, Math.round(r.h / block));
  const small = document.createElement("canvas");
  small.width = sw;
  small.height = sh;
  const s = small.getContext("2d")!;
  s.imageSmoothingEnabled = true;
  s.imageSmoothingQuality = "high";
  s.drawImage(ctx.canvas, r.x, r.y, r.w, r.h, 0, 0, sw, sh);
  ctx.save();
  if (mode === "pixelate") {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, sw, sh, r.x, r.y, r.w, r.h);
  } else {
    // Up in two steps with smoothing, so the blocks melt into a soft blur.
    const mid = document.createElement("canvas");
    mid.width = Math.max(1, sw * 3);
    mid.height = Math.max(1, sh * 3);
    const m = mid.getContext("2d")!;
    m.imageSmoothingEnabled = true;
    m.imageSmoothingQuality = "high";
    m.drawImage(small, 0, 0, mid.width, mid.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(mid, 0, 0, mid.width, mid.height, r.x, r.y, r.w, r.h);
  }
  ctx.restore();
}
