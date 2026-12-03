/** Colour conversions for the colour picker: hex, RGB, HSV (the picker's square) and HSL. */

export type Rgb = [number, number, number];
export type Hsv = [number, number, number];
export type Hsl = [number, number, number];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const rgbToHex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("")}`;

/** Hue 0–360, saturation and value 0–1. */
export function rgbToHsv(r: number, g: number, b: number): Hsv {
  r /= 255;
  g /= 255;
  b /= 255;
  const mx = Math.max(r, g, b);
  const d = mx - Math.min(r, g, b);
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx];
}

export function hsvToRgb(h: number, s: number, v: number): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255;
  };
  return [f(5), f(3), f(1)];
}

/** Hue 0–360, saturation and lightness 0–100, rounded. */
export function rgbToHsl(r: number, g: number, b: number): Hsl {
  r /= 255;
  g /= 255;
  b /= 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const d = mx - mn;
  let h = 0;
  let s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  }
  return [Math.round((h * 60 + 360) % 360), Math.round(s * 100), Math.round(l * 100)];
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };
  return [f(0), f(8), f(4)];
}

/** A colour typed or pasted as #hex, #abc, rgb(…) or hsl(…), as lower-case #rrggbb. Null when it isn't one. */
export function parseColour(text: string): string | null {
  const t = text.trim().toLowerCase();
  let m = t.match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/);
  if (m) return `#${m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]}`;
  m = t.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[,/][^)]*)?\)?$/);
  if (m && [m[1], m[2], m[3]].every((v) => Number(v) <= 255)) return rgbToHex(+m[1], +m[2], +m[3]);
  m = t.match(/^hsla?\(\s*(\d+(?:\.\d+)?)(?:deg)?[\s,]+(\d+(?:\.\d+)?)%?[\s,]+(\d+(?:\.\d+)?)%?\s*(?:[,/][^)]*)?\)?$/);
  if (m && +m[2] <= 100 && +m[3] <= 100) return rgbToHex(...hslToRgb(+m[1] % 360, +m[2], +m[3]));
  return null;
}
