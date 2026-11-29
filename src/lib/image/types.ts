export type OutMime = "image/jpeg" | "image/png" | "image/webp";

/** One recipe that covers every standard image tool. Steps run in this order: crop, resize, rotate/flip, encode. */
export interface ImageJob {
  /** Crop to an aspect ratio (width / height). Anchor 0–1 picks which part is kept (0.5 = centre). */
  crop?: { ratio: number; anchorX: number; anchorY: number } | null;
  /** Resize the (cropped, rotated) result. Width/height in px, or a percentage. */
  resize?: {
    width?: number | null;
    height?: number | null;
    percent?: number | null;
    keepRatio: boolean;
    allowUpscale: boolean;
  } | null;
  rotate?: 0 | 90 | 180 | 270;
  flipH?: boolean;
  flipV?: boolean;
  format: OutMime | "same";
  /** 0–1, for JPG and WebP. */
  quality: number;
  /** Try to keep each file under this size (lossy formats lower their quality; PNG reduces colours). */
  targetKB?: number | null;
  /** Fill colour behind the image. JPG always gets one (white if not set). */
  background?: string | null;
  /** PNG palette size: 0 or undefined = lossless canvas PNG, 2–256 = quantised (smaller). */
  pngColors?: number;
}

export interface JobResult {
  blob: Blob;
  width: number;
  height: number;
  mime: string;
  qualityUsed?: number;
  /** The browser couldn't encode the requested format (e.g. WebP in Safari) and PNG was used. */
  fellBack?: boolean;
  /** A target size was set and this file is still over it. */
  overBudget?: boolean;
}
