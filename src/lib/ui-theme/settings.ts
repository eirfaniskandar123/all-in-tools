/**
 * Settings for ui.css: the one theme file behind the `ui-` component layer.
 *
 * ui.css only defines `--ui-*` variables and `ui-` classes, so adding it to a Bootstrap page changes
 * nothing that is already there. The settings are saved inside the file (see readSettings in css.ts),
 * so a ui.css can be opened again in Theme Builder.
 */

export const UI_COLORS = ["primary", "secondary", "success", "danger", "warning", "info"] as const;
export type UiColor = (typeof UI_COLORS)[number];

export const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Shade = (typeof SHADES)[number];

/**
 * Fonts ui.css can use. `inherit` keeps the page's own font and loads nothing.
 * `google` is the Google Fonts family name; `max` is its heaviest weight there.
 */
export const UI_FONTS = {
  inherit: { label: "Your page's font", stack: null, google: null, max: 900 },
  system: { label: "System font", stack: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', google: null, max: 900 },
  geist: { label: "Geist", stack: '"Geist", ui-sans-serif, system-ui, sans-serif', google: "Geist", max: 900 },
  inter: { label: "Inter", stack: '"Inter", ui-sans-serif, system-ui, sans-serif', google: "Inter", max: 900 },
  "dm-sans": { label: "DM Sans", stack: '"DM Sans", ui-sans-serif, system-ui, sans-serif', google: "DM Sans", max: 900 },
  "plus-jakarta-sans": { label: "Plus Jakarta Sans", stack: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif', google: "Plus Jakarta Sans", max: 800 },
  "ibm-plex-sans": { label: "IBM Plex Sans", stack: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif', google: "IBM Plex Sans", max: 700 },
  nunito: { label: "Nunito", stack: '"Nunito", ui-sans-serif, system-ui, sans-serif', google: "Nunito", max: 900 },
  figtree: { label: "Figtree", stack: '"Figtree", ui-sans-serif, system-ui, sans-serif', google: "Figtree", max: 900 },
} as const;
export type UiFontId = keyof typeof UI_FONTS;

export type NeutralId = "gray" | "cool" | "warm" | "brand";
/**
 * When components turn dark.
 * attribute = only inside data-bs-theme="dark" or data-theme="dark" (Bootstrap's own switch), so a page
 *             that is light stays light even on a computer set to dark mode.
 * device    = also when the device is set to dark mode, unless the page says data-bs-theme="light".
 * off       = always light.
 */
export type DarkMode = "attribute" | "device" | "off";
export type LookId = "classic" | "modern" | "soft" | "bold";
export type ShadowId = "none" | "subtle" | "raised" | "offset";
export type DensityId = "compact" | "comfy" | "roomy";
export type HoverId = "subtle" | "medium" | "strong";
export type PressId = "none" | "slight" | "deep";
export type MotionId = "off" | "subtle" | "lively";
export type RingColor = "brand" | "match" | "text";
export type BreakpointPreset = "bootstrap" | "tailwind" | "custom";

export const BREAKPOINT_NAMES = ["sm", "md", "lg", "xl", "xxl"] as const;
export type BreakpointName = (typeof BREAKPOINT_NAMES)[number];
export type Breakpoints = Record<BreakpointName, number>;

export const BREAKPOINTS: Record<Exclude<BreakpointPreset, "custom">, Breakpoints> = {
  bootstrap: { sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 },
  tailwind: { sm: 640, md: 768, lg: 1024, xl: 1280, xxl: 1536 },
};

export interface UiSettings {
  v: 1;
  name: string;
  colors: Record<UiColor, string>;
  neutral: NeutralId;
  dark: DarkMode;
  font: UiFontId;
  /** Base text size in px. */
  base: number;
  headWeight: number;
  look: LookId;
  /** Corner size of buttons and fields in px. Cards get 1.5×. */
  radius: number;
  /** Border width in px. */
  border: number;
  shadow: ShadowId;
  density: DensityId;
  breakpointPreset: BreakpointPreset;
  breakpoints: Breakpoints;
  hover: HoverId;
  ring: { width: number; color: RingColor; gap: number };
  press: PressId;
  /** Opacity of disabled controls, in %. */
  disabled: number;
  motion: MotionId;
}

/** The corner, border, shadow, spacing and heading settings each look starts from. */
export const LOOKS: Record<LookId, { label: string; radius: number; border: number; shadow: ShadowId; density: DensityId; headWeight: number }> = {
  classic: { label: "Classic", radius: 6, border: 1, shadow: "none", density: "comfy", headWeight: 600 },
  modern: { label: "Modern", radius: 8, border: 1, shadow: "subtle", density: "comfy", headWeight: 600 },
  soft: { label: "Soft", radius: 14, border: 0, shadow: "raised", density: "roomy", headWeight: 600 },
  bold: { label: "Bold", radius: 4, border: 2, shadow: "offset", density: "comfy", headWeight: 800 },
};

/** The default ui.css: what people get without opening Theme Builder. It loads no font. */
export const DEFAULT_UI: UiSettings = {
  v: 1,
  name: "Default",
  colors: { primary: "#4f46e5", secondary: "#64748b", success: "#16a34a", danger: "#dc2626", warning: "#d97706", info: "#0891b2" },
  neutral: "gray",
  dark: "attribute",
  font: "inherit",
  base: 16,
  headWeight: 600,
  look: "modern",
  radius: 8,
  border: 1,
  shadow: "subtle",
  density: "comfy",
  breakpointPreset: "bootstrap",
  breakpoints: { ...BREAKPOINTS.bootstrap },
  hover: "medium",
  ring: { width: 2, color: "brand", gap: 2 },
  press: "slight",
  disabled: 55,
  motion: "subtle",
};

const HEX = /^#[0-9a-f]{6}$/i;
const int = (v: unknown, min: number, max: number, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : fallback);
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : fallback);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** A theme name that is safe inside a CSS comment: one line, no comment end, at most 60 characters. */
export function cleanName(v: unknown): string {
  if (typeof v !== "string") return "My theme";
  let s = v.replace(/[\u0000-\u001f\u007f]+/g, " ");
  // Repeat: removing one "*/" can join "*" and "/" around it into a new one ("**//").
  while (s.includes("*/")) s = s.replace(/\*\//g, "");
  s = s.replace(/\s+/g, " ").trim().slice(0, 60).trim();
  return s || "My theme";
}

/** Custom breakpoints must be whole pixels, between 200 and 4000, each wider than the last. */
function cleanBreakpoints(v: unknown, fallback: Breakpoints): Breakpoints {
  const o = obj(v);
  const out = {} as Breakpoints;
  let last = 0;
  for (const k of BREAKPOINT_NAMES) {
    const n = o[k];
    if (typeof n !== "number" || !Number.isInteger(n) || n < 200 || n > 4000 || n <= last) return { ...fallback };
    out[k] = n;
    last = n;
  }
  return out;
}

/**
 * Settings with every value checked. Saved and opened files can be edited by hand, and every
 * value ends up in CSS, so anything unexpected falls back to the default.
 */
export function cleanSettings(input: unknown): UiSettings {
  const o = obj(input);
  const d = DEFAULT_UI;
  const c = obj(o.colors);
  const colors = {} as Record<UiColor, string>;
  for (const k of UI_COLORS) colors[k] = typeof c[k] === "string" && HEX.test(c[k] as string) ? (c[k] as string).toLowerCase() : d.colors[k];
  const breakpointPreset = oneOf(o.breakpointPreset, ["bootstrap", "tailwind", "custom"] as const, d.breakpointPreset);
  const breakpoints = breakpointPreset === "custom" ? cleanBreakpoints(o.breakpoints, BREAKPOINTS.bootstrap) : { ...BREAKPOINTS[breakpointPreset] };
  const ring = obj(o.ring);
  return {
    v: 1,
    name: cleanName(o.name ?? d.name),
    colors,
    neutral: oneOf(o.neutral, ["gray", "cool", "warm", "brand"] as const, d.neutral),
    dark: oneOf(o.dark, ["attribute", "device", "off"] as const, d.dark),
    font: oneOf(o.font, Object.keys(UI_FONTS) as UiFontId[], d.font),
    base: int(o.base, 12, 20, d.base),
    headWeight: int(o.headWeight, 400, 900, d.headWeight),
    look: oneOf(o.look, ["classic", "modern", "soft", "bold"] as const, d.look),
    radius: int(o.radius, 0, 24, d.radius),
    border: int(o.border, 0, 3, d.border),
    shadow: oneOf(o.shadow, ["none", "subtle", "raised", "offset"] as const, d.shadow),
    density: oneOf(o.density, ["compact", "comfy", "roomy"] as const, d.density),
    breakpointPreset,
    breakpoints,
    hover: oneOf(o.hover, ["subtle", "medium", "strong"] as const, d.hover),
    ring: { width: int(ring.width, 1, 4, d.ring.width), color: oneOf(ring.color, ["brand", "match", "text"] as const, d.ring.color), gap: int(ring.gap, 0, 4, d.ring.gap) },
    press: oneOf(o.press, ["none", "slight", "deep"] as const, d.press),
    disabled: int(o.disabled, 30, 80, d.disabled),
    motion: oneOf(o.motion, ["off", "subtle", "lively"] as const, d.motion),
  };
}

/** Apply a look: its corners, borders, shadows, spacing and heading weight. */
export function withLook(s: UiSettings, look: LookId): UiSettings {
  const L = LOOKS[look];
  return { ...s, look, radius: L.radius, border: L.border, shadow: L.shadow, density: L.density, headWeight: L.headWeight };
}
