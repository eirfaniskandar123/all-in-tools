/** Pixel grid maths for the Pixel Profile Maker. A grid is n × n; each cell is a "#rrggbb" colour or null (transparent). */

export type Cell = string | null;

export interface Grid {
  n: number;
  px: Cell[];
}

export const SIZES = [16, 32] as const;

export function blank(n: number): Cell[] {
  return new Array<Cell>(n * n).fill(null);
}

/** Nearest-neighbour resize, so 16 → 32 splits every pixel into four and 32 → 16 keeps one of each four. */
export function resample(px: Cell[], from: number, to: number): Cell[] {
  const out = blank(to);
  for (let y = 0; y < to; y++) {
    for (let x = 0; x < to; x++) out[y * to + x] = px[Math.floor((y * from) / to) * from + Math.floor((x * from) / to)];
  }
  return out;
}

/** Set one pixel, and its mirror image across the vertical centre line when mirror is on. Returns a new array. */
export function paint(px: Cell[], n: number, x: number, y: number, colour: Cell, mirror: boolean): Cell[] {
  const out = px.slice();
  out[y * n + x] = colour;
  if (mirror) out[y * n + (n - 1 - x)] = colour;
  return out;
}

/** Fill the connected area of the same colour (4 directions). Returns a new array. */
export function fill(px: Cell[], n: number, x: number, y: number, colour: Cell, mirror = false): Cell[] {
  const out = px.slice();
  const run = (sx: number, sy: number) => {
    const target = out[sy * n + sx];
    if (target === colour) return;
    const stack: [number, number][] = [[sx, sy]];
    while (stack.length) {
      const [cx, cy] = stack.pop()!;
      if (cx < 0 || cy < 0 || cx >= n || cy >= n) continue;
      const i = cy * n + cx;
      if (out[i] !== target) continue;
      out[i] = colour;
      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
  };
  run(x, y);
  if (mirror) run(n - 1 - x, y);
  return out;
}

/** Cells on the straight line between two cells (Bresenham), so fast drags leave no gaps. */
export function line(a: { x: number; y: number }, b: { x: number; y: number }): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  let x0 = a.x;
  let y0 = a.y;
  const dx = Math.abs(b.x - x0);
  const dy = -Math.abs(b.y - y0);
  const sx = x0 < b.x ? 1 : -1;
  const sy = y0 < b.y ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    pts.push({ x: x0, y: y0 });
    if (x0 === b.x && y0 === b.y) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
  return pts;
}

export function isValidGrid(g: unknown): g is Grid {
  if (!g || typeof g !== "object") return false;
  const { n, px } = g as Grid;
  return (
    (n === 16 || n === 32) &&
    Array.isArray(px) &&
    px.length === n * n &&
    px.every((c) => c === null || (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)))
  );
}

/** RGBA bytes for an n × n grid (used for previews and export). */
export function toRgba(px: Cell[], n: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(n * n * 4);
  px.forEach((c, i) => {
    if (!c) return;
    const v = parseInt(c.slice(1), 16);
    data[i * 4] = (v >> 16) & 255;
    data[i * 4 + 1] = (v >> 8) & 255;
    data[i * 4 + 2] = v & 255;
    data[i * 4 + 3] = 255;
  });
  return data;
}
