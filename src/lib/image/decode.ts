/** Decode a file for the pipeline. Raster images become an ImageBitmap with phone rotation (EXIF) applied. */

export interface Decoded {
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  /** SVG: drawn directly at the output size, so it must stay on the main thread. */
  vector: boolean;
}

export function isSvg(file: File) {
  return file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
}

/** Give SVGs without width/height an intrinsic size from their viewBox, so they rasterise at the right size. */
export function normalizeSvg(text: string): { svg: string; width: number; height: number } {
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const el = doc.documentElement;
  if (el.nodeName.toLowerCase() !== "svg") throw new Error("Not a valid SVG file");
  const vb = el.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
  const num = (v: string | null) => (v && !v.includes("%") ? parseFloat(v) : NaN);
  let w = num(el.getAttribute("width"));
  let h = num(el.getAttribute("height"));
  if (vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
    if (!(w > 0) && !(h > 0)) {
      w = vb[2];
      h = vb[3];
    } else if (!(w > 0)) w = (h * vb[2]) / vb[3];
    else if (!(h > 0)) h = (w * vb[3]) / vb[2];
  }
  if (!(w > 0) || !(h > 0)) {
    w = 300;
    h = 150;
  }
  el.setAttribute("width", String(w));
  el.setAttribute("height", String(h));
  return { svg: new XMLSerializer().serializeToString(el), width: w, height: h };
}

export async function decode(file: File): Promise<Decoded> {
  if (isSvg(file)) {
    const { svg, width, height } = normalizeSvg(await file.text());
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    return { source: img, width, height, vector: true };
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  return { source: bitmap, width: bitmap.width, height: bitmap.height, vector: false };
}
