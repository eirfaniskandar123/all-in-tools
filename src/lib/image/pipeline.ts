import UPNG from "upng-js";
import type { ImageJob, JobResult, OutMime } from "./types";

/**
 * The image pipeline. It only uses canvas APIs, so the same code runs on the main thread
 * (HTMLCanvasElement) and in the worker (OffscreenCanvas).
 */

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx = CanvasRenderingContext2D;

export interface CanvasEnv {
  make(w: number, h: number): AnyCanvas;
  toBlob(c: AnyCanvas, mime: string, quality?: number): Promise<Blob>;
}

export type Source = CanvasImageSource & { width: number; height: number };

function ctx(c: AnyCanvas): Ctx {
  const x = c.getContext("2d") as unknown as Ctx | null;
  if (!x) throw new Error("Canvas 2D is not available");
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = "high";
  return x;
}

const LOSSY: OutMime[] = ["image/jpeg", "image/webp"];

export function resolveMime(job: ImageJob, srcMime: string): OutMime {
  if (job.format !== "same") return job.format;
  if (srcMime === "image/jpeg" || srcMime === "image/png" || srcMime === "image/webp") return srcMime;
  return "image/png";
}

/** Work out the crop rectangle, the size before rotation, and the final output size. */
export function planGeometry(srcW: number, srcH: number, job: ImageJob) {
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (job.crop && job.crop.ratio > 0) {
    const r = job.crop.ratio;
    if (sw / sh > r) {
      const w = Math.round(sh * r);
      sx = Math.round((sw - w) * clamp01(job.crop.anchorX));
      sw = w;
    } else {
      const h = Math.round(sw / r);
      sy = Math.round((sh - h) * clamp01(job.crop.anchorY));
      sh = h;
    }
  }
  const quarter = job.rotate === 90 || job.rotate === 270;
  // Size after rotation, before resize.
  let outW = quarter ? sh : sw;
  let outH = quarter ? sw : sh;

  const rz = job.resize;
  if (rz) {
    if (rz.percent && rz.percent > 0) {
      outW = Math.round((outW * rz.percent) / 100);
      outH = Math.round((outH * rz.percent) / 100);
    } else if (rz.width || rz.height) {
      const w = rz.width || 0;
      const h = rz.height || 0;
      if (rz.keepRatio) {
        const k = Math.min(w ? w / outW : Infinity, h ? h / outH : Infinity);
        const kk = rz.allowUpscale ? k : Math.min(1, k);
        outW = Math.round(outW * kk);
        outH = Math.round(outH * kk);
      } else {
        outW = w || outW;
        outH = h || outH;
      }
    }
  }
  outW = Math.max(1, Math.min(outW, 16384));
  outH = Math.max(1, Math.min(outH, 16384));
  // The crop region is scaled to this size, then rotated.
  const drawW = quarter ? outH : outW;
  const drawH = quarter ? outW : outH;
  return { sx, sy, sw, sh, drawW, drawH, outW, outH, quarter };
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

/** Scale a region down in halving steps so large reductions stay sharp. Vector sources are drawn directly. */
function scaleRegion(env: CanvasEnv, src: Source, g: ReturnType<typeof planGeometry>, vector: boolean): AnyCanvas {
  let cur: CanvasImageSource = src;
  let cx = g.sx;
  let cy = g.sy;
  let cw = g.sw;
  let ch = g.sh;
  if (!vector) {
    while (cw / 2 >= g.drawW && ch / 2 >= g.drawH && cw > 2 && ch > 2) {
      const next = env.make(Math.round(cw / 2), Math.round(ch / 2));
      ctx(next).drawImage(cur, cx, cy, cw, ch, 0, 0, next.width, next.height);
      cur = next;
      cx = 0;
      cy = 0;
      cw = next.width;
      ch = next.height;
    }
  }
  const out = env.make(g.drawW, g.drawH);
  ctx(out).drawImage(cur, cx, cy, cw, ch, 0, 0, g.drawW, g.drawH);
  return out;
}

function orient(env: CanvasEnv, src: AnyCanvas, job: ImageJob, g: ReturnType<typeof planGeometry>, background: string | null): AnyCanvas {
  const rotate = job.rotate ?? 0;
  if (!rotate && !job.flipH && !job.flipV && !background) return src;
  const out = env.make(g.outW, g.outH);
  const x = ctx(out);
  if (background) {
    x.fillStyle = background;
    x.fillRect(0, 0, g.outW, g.outH);
  }
  x.translate(g.outW / 2, g.outH / 2);
  x.rotate((rotate * Math.PI) / 180);
  x.scale(job.flipH ? -1 : 1, job.flipV ? -1 : 1);
  x.drawImage(src, -g.drawW / 2, -g.drawH / 2, g.drawW, g.drawH);
  return out;
}

async function encodePng(env: CanvasEnv, c: AnyCanvas, colors: number): Promise<Blob> {
  if (!colors) return env.toBlob(c, "image/png");
  const data = ctx(c).getImageData(0, 0, c.width, c.height);
  const buf = UPNG.encode([data.data.buffer as ArrayBuffer], c.width, c.height, Math.min(256, Math.max(2, colors)));
  return new Blob([buf], { type: "image/png" });
}

async function encode(env: CanvasEnv, c: AnyCanvas, mime: OutMime, job: ImageJob): Promise<Omit<JobResult, "width" | "height">> {
  const limit = job.targetKB ? job.targetKB * 1024 : Infinity;

  if (mime === "image/png") {
    let colors = job.pngColors ?? 0;
    let blob = await encodePng(env, c, colors);
    if (blob.size > limit) {
      // Lossless PNG over budget: switch to a palette and shrink it until it fits.
      for (const n of [256, 128, 64, 32, 16]) {
        if (colors && n >= colors) continue;
        colors = n;
        blob = await encodePng(env, c, n);
        if (blob.size <= limit) break;
      }
    }
    return { blob, mime: blob.type, overBudget: blob.size > limit };
  }

  const first = await env.toBlob(c, mime, job.quality);
  if (first.type !== mime) {
    // e.g. Safari can't encode WebP and silently returns PNG.
    return { blob: first, mime: first.type, fellBack: true, overBudget: first.size > limit };
  }
  if (first.size <= limit) return { blob: first, mime, qualityUsed: job.quality };

  // Binary search for the highest quality that fits the target.
  let lo = 0.05;
  let hi = job.quality;
  let best: Blob | null = null;
  let bestQ = lo;
  for (let i = 0; i < 7; i++) {
    const q = (lo + hi) / 2;
    const b = await env.toBlob(c, mime, q);
    if (b.size <= limit) {
      best = b;
      bestQ = q;
      lo = q;
    } else hi = q;
  }
  if (best) return { blob: best, mime, qualityUsed: +bestQ.toFixed(2) };
  const smallest = await env.toBlob(c, mime, 0.05);
  return { blob: smallest, mime, qualityUsed: 0.05, overBudget: smallest.size > limit };
}

export async function runJob(src: Source, srcMime: string, job: ImageJob, env: CanvasEnv, vector = false): Promise<JobResult> {
  const mime = resolveMime(job, srcMime);
  const g = planGeometry(src.width, src.height, job);
  const scaled = scaleRegion(env, src, g, vector);
  const background = job.background ?? (mime === "image/jpeg" ? "#FFFFFF" : null);
  const out = orient(env, scaled, job, g, background);
  const enc = await encode(env, out, mime, job);
  return { ...enc, width: out.width, height: out.height, mime: enc.mime, qualityUsed: LOSSY.includes(mime) ? enc.qualityUsed : undefined };
}
