/**
 * The Icons page: Lucide's icons, search, and the code to copy (HTML with ui.css, Blade, Tailwind,
 * an SVG file). The data comes from public/lucide/lucide-<version>.json (scripts/gen-icon-library.mjs).
 */
import { tw } from "@/lib/ui-theme/tailwind";

export interface Icon {
  name: string;
  /** The shapes inside <svg>: path, circle, rect, line, polyline, polygon, ellipse. */
  inner: string;
  tags: string[];
  categories: string[];
  /** Older names for the same drawing (trash-2 for trash). */
  aliases: string[];
}

/** The JSON file: { version, categories: [title], icons: [[name, inner, "tags", [categoryIndex], [alias]]] }. */
export interface IconFile {
  version: string;
  categories: string[];
  icons: [string, string, string, number[], string[]][];
}

export function readIconFile(f: IconFile): Icon[] {
  return f.icons.map(([name, inner, tags, cats, aliases]) => ({
    name,
    inner,
    tags: tags ? tags.split(" ") : [],
    categories: cats.map((i) => f.categories[i]).filter(Boolean),
    aliases,
  }));
}

/** Everyday words that aren't in an icon's name or Lucide's tags. */
const SYNONYMS: Record<string, string[]> = {
  delete: ["trash"],
  remove: ["trash", "x", "minus", "circle-minus"],
  edit: ["pencil", "pen", "square-pen"],
  home: ["house"],
  close: ["x", "circle-x"],
  cart: ["shopping-cart", "shopping-bag"],
  basket: ["shopping-basket", "shopping-cart"],
  money: ["banknote", "wallet", "coins", "circle-dollar-sign"],
  pay: ["credit-card", "wallet", "banknote"],
  email: ["mail"],
  add: ["plus", "circle-plus", "square-plus"],
  new: ["plus", "file-plus"],
  warning: ["triangle-alert", "circle-alert"],
  error: ["circle-x", "octagon-alert", "circle-alert"],
  success: ["circle-check", "check"],
  done: ["check", "circle-check"],
  options: ["ellipsis", "ellipsis-vertical", "settings"],
  more: ["ellipsis", "ellipsis-vertical"],
  gear: ["settings", "cog"],
  location: ["map-pin"],
  address: ["map-pin", "house"],
  time: ["clock"],
  date: ["calendar"],
  profile: ["user", "circle-user"],
  account: ["user", "circle-user"],
  logout: ["log-out"],
  login: ["log-in"],
  photo: ["image", "camera"],
  picture: ["image"],
  like: ["heart", "thumbs-up"],
  hamburger: ["menu"],
  share: ["share", "share-2", "send"],
  save: ["save", "download"],
  upload: ["upload", "cloud-upload"],
  notification: ["bell"],
  password: ["lock", "key-round", "eye", "eye-off"],
  show: ["eye"],
  hide: ["eye-off"],
  dashboard: ["layout-dashboard", "gauge"],
  order: ["package", "receipt", "shopping-bag"],
  invoice: ["receipt", "file-text"],
  print: ["printer"],
  phone: ["phone", "smartphone"],
  chat: ["message-circle", "message-square"],
  sort: ["arrow-up-down", "arrow-down-wide-narrow", "chevrons-up-down"],
};

const words = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);

/**
 * Icons that match every word of the query, best first: the exact name, then names that start with
 * the word, names that contain it, older names, everyday words (delete → trash) and Lucide's tags.
 */
export function searchIcons(icons: Icon[], query: string, category?: string | null): Icon[] {
  const pool = category ? icons.filter((i) => i.categories.includes(category)) : icons;
  const q = words(query);
  if (!q.length) return pool;
  const joined = q.join("-");
  const scored: [Icon, number][] = [];
  for (const icon of pool) {
    let total = 0;
    for (const w of q) {
      const parts = icon.name.split("-");
      let s = 0;
      if (icon.name === w || icon.name === joined) s = 100;
      else if (icon.aliases.includes(w) || icon.aliases.includes(joined)) s = 90;
      else if (parts.includes(w)) s = 80;
      else if (icon.name.startsWith(w)) s = 70;
      else if (parts.some((p) => p.startsWith(w))) s = 55;
      else if (icon.name.includes(w)) s = 40;
      else if (icon.aliases.some((a) => a.startsWith(w))) s = 35;
      else if (Object.entries(SYNONYMS).some(([k, list]) => k.startsWith(w) && w.length >= 3 && list.includes(icon.name))) s = 50;
      else if (icon.tags.some((t) => t === w)) s = 25;
      else if (w.length >= 3 && icon.tags.some((t) => t.startsWith(w))) s = 15;
      else if (w.length >= 3 && icon.categories.some((c) => c.toLowerCase().startsWith(w))) s = 5;
      if (!s) {
        total = 0;
        break;
      }
      total += s;
    }
    // Shorter names first among equals: "cart" before "cart-arrow-down".
    if (total) scored.push([icon, total - icon.name.length / 100]);
  }
  return scored.sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name)).map(([i]) => i);
}

/* ---------- Code to copy ---------- */

export type IconFormat = "html" | "blade" | "tailwind" | "svg";
export type IconColor = "text" | "primary" | "muted";
export interface IconStyle {
  /** px */
  size: number;
  stroke: number;
  color: IconColor;
}
export const DEFAULT_STYLE: IconStyle = { size: 20, stroke: 2, color: "text" };
export const SIZES = [16, 20, 24, 32] as const;
export const STROKES = [1, 1.5, 2, 2.5] as const;

const TW_SIZE: Record<number, string> = {
  16: "size-4",
  20: "size-5",
  24: "size-6",
  32: "size-8",
};
const UI_COLOR: Record<IconColor, string> = {
  text: "",
  primary: "ui-text-primary",
  muted: "ui-text-muted",
};
const TW_COLOR: Record<IconColor, string> = {
  text: "",
  primary: "text-ui-primary-text",
  muted: "text-ui-muted",
};

/** The shapes one per line, for code. */
const lines = (inner: string, indent = "  ") =>
  inner
    .replace(/ \/></g, " />\n<")
    .split("\n")
    .map((l) => indent + l)
    .join("\n");
const attrs = (stroke: number) => `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"`;

/** The ui.css icon is 1.25em (20px next to 16px text); other sizes go in a style, which beats the class. */
const uiSize = (size: number) => (size === 20 ? "" : ` style="width: ${size}px; height: ${size}px"`);

export function iconCode(icon: Icon, format: IconFormat, s: IconStyle): string {
  switch (format) {
    case "html": {
      const cls = ["ui-icon", UI_COLOR[s.color]].filter(Boolean).join(" ");
      return `<svg class="${cls}"${uiSize(s.size)} ${attrs(s.stroke)} aria-hidden="true">\n${lines(icon.inner)}\n</svg>`;
    }
    case "tailwind": {
      const cls = [TW_SIZE[s.size] ?? `size-[${s.size}px]`, "shrink-0", TW_COLOR[s.color]].filter(Boolean).join(" ");
      return `<svg class="${cls}" ${attrs(s.stroke)} aria-hidden="true">\n${lines(icon.inner)}\n</svg>`;
    }
    case "svg":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.size}" height="${s.size}" ${attrs(s.stroke)}>\n${lines(icon.inner)}\n</svg>\n`;
    case "blade": {
      const extra = [s.size !== 20 ? `size="${s.size}"` : "", s.stroke !== 2 ? `stroke="${s.stroke}"` : "", UI_COLOR[s.color] ? `class="${UI_COLOR[s.color]}"` : ""].filter(Boolean);
      return `<x-pt.icon name="${icon.name}"${extra.length ? ` ${extra.join(" ")}` : ""} />`;
    }
  }
}

/** resources/views/icons/{name}.blade.php: only the drawing. x-pt.icon wraps it in <svg>. */
export const bladeIconFile = (icon: Icon) => `${lines(icon.inner, "")}\n`;

/** A standalone SVG file, for downloads. */
export const svgFile = (icon: Icon, s: IconStyle) => iconCode(icon, "svg", s);

/** The icon in three ui.css buttons: before the text, after it, and on its own with a label. */
export function buttonCode(icon: Icon, format: Exclude<IconFormat, "svg">, stroke = 2): string {
  const n = icon.name;
  if (format === "blade") {
    return [
      `<x-pt.button icon="${n}">Add to cart</x-pt.button>`,
      `<x-pt.button icon="${n}" icon-position="end" variant="outline">Checkout</x-pt.button>`,
      `<x-pt.button icon="${n}" label="Open cart" />`,
    ].join("\n");
  }
  const i = `<svg ${attrs(stroke)} aria-hidden="true">${icon.inner}</svg>`;
  const cls = (c: string) => (format === "tailwind" ? tw(c, "button") : c);
  return [
    `<button type="button" class="${cls("ui-btn")}">${i}Add to cart</button>`,
    `<button type="button" class="${cls("ui-btn ui-btn-outline")}">Checkout${i}</button>`,
    `<button type="button" class="${cls("ui-btn ui-btn-icon")}" aria-label="Open cart" title="Open cart">${i}</button>`,
  ].join("\n");
}
