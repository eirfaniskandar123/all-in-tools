/** Page geometry for Image to PDF. Units are PDF points (1/72 inch). */

export type PageSize = "a4" | "letter" | "fit";
export type Orientation = "auto" | "portrait" | "landscape";
export type Margin = "none" | "small" | "large";

export const PAGE_POINTS: Record<Exclude<PageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

/** 10 mm and 20 mm. */
export const MARGIN_POINTS: Record<Margin, number> = { none: 0, small: 28.35, large: 56.69 };

/** Pixels to points at 96 dpi, the size a browser shows an image at 100%. */
const PX = 0.75;

export interface PageLayout {
  pageW: number;
  pageH: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function layoutPage(imgW: number, imgH: number, o: { size: PageSize; orientation: Orientation; margin: Margin }): PageLayout {
  const m = MARGIN_POINTS[o.margin];
  if (o.size === "fit") {
    const w = imgW * PX;
    const h = imgH * PX;
    return { pageW: w + m * 2, pageH: h + m * 2, x: m, y: m, w, h };
  }
  let [pw, ph] = PAGE_POINTS[o.size];
  const landscape = o.orientation === "landscape" || (o.orientation === "auto" && imgW > imgH);
  if (landscape) [pw, ph] = [ph, pw];
  const aw = pw - m * 2;
  const ah = ph - m * 2;
  const k = Math.min(aw / imgW, ah / imgH);
  const w = imgW * k;
  const h = imgH * k;
  // PDF y runs upwards from the bottom of the page.
  return { pageW: pw, pageH: ph, x: (pw - w) / 2, y: (ph - h) / 2, w, h };
}
