/**
 * The themes the component library can show its examples in, and how they're stored.
 * Theme Builder (phase C) saves to the same key, so its themes appear here by themselves.
 */
import { radii, withKit, type StudioTheme } from "@/lib/theme-studio/kit/model";
import { STARTERS as STUDIO_STARTERS, type SavedTheme } from "@/lib/theme-studio/storage";
import { uiCss } from "./css";
import { DEFAULT_UI, cleanSettings, withLook, type UiSettings } from "./settings";

/** Themes made in Theme Builder or opened from a ui.css: [{ id, settings, updatedAt }]. */
export const UI_THEMES_KEY = "purpletab:ui-themes";
/** The library's own choices: { theme, mode, lang }. */
export const LIBRARY_PREFS_KEY = "purpletab:ui-library";

export interface StoredUiTheme {
  id: string;
  settings: UiSettings;
  updatedAt: number;
}

export interface LibraryTheme {
  id: string;
  label: string;
  group: "default" | "starter" | "yours";
  settings: UiSettings;
  /** When it was last saved (your themes), to tell same-named themes apart. */
  updatedAt?: number;
  /** "Theme Studio" for themes made in the old Theme Studio. */
  tag?: string;
}

const starter = (id: string, name: string, s: Partial<UiSettings>, look: UiSettings["look"]): LibraryTheme => ({
  id,
  label: name,
  group: "starter",
  settings: cleanSettings({ ...withLook(DEFAULT_UI, look), ...s, name }),
});

/** Starter themes only use fonts the site hosts itself, so previews show the real font. */
export const STARTER_THEMES: LibraryTheme[] = [
  starter("starter-purple", "Purple · Soft", { colors: { ...DEFAULT_UI.colors, primary: "#7c3aed" }, font: "figtree", neutral: "brand" }, "soft"),
  starter("starter-ocean", "Ocean · Classic", { colors: { ...DEFAULT_UI.colors, primary: "#0284c7" }, font: "inter", neutral: "cool" }, "classic"),
  starter("starter-forest", "Forest · Modern", { colors: { ...DEFAULT_UI.colors, primary: "#15803d" }, font: "nunito", neutral: "warm" }, "modern"),
  starter("starter-sunset", "Sunset · Bold", { colors: { ...DEFAULT_UI.colors, primary: "#ea580c" }, font: "inter", neutral: "warm" }, "bold"),
];

export const DEFAULT_THEME: LibraryTheme = { id: "default", label: "Default look (no setup)", group: "default", settings: DEFAULT_UI };

const NEUTRAL: Record<string, UiSettings["neutral"]> = { zinc: "gray", gray: "gray", slate: "cool", stone: "warm" };
const DENSITY: Record<string, UiSettings["density"]> = { compact: "compact", default: "comfy", comfortable: "roomy" };

/** A theme saved in Theme Studio, as ui.css settings, so people's existing themes show here too. */
export function fromStudioTheme(saved: SavedTheme): UiSettings {
  const t: StudioTheme = withKit(saved);
  const k = t.kit;
  const colors = { ...DEFAULT_UI.colors, primary: t.brand };
  for (const name of ["secondary", "success", "danger", "warning", "info"] as const) {
    const hex = k.palette.find((p) => p.name === name)?.hex;
    if (hex && /^#[0-9a-f]{6}$/i.test(hex)) colors[name] = hex.toLowerCase();
  }
  const shadow: UiSettings["shadow"] = k.shadow === "none" ? "none" : k.look === "bold" ? "offset" : k.shadow === "strong" ? "raised" : "subtle";
  return cleanSettings({
    ...DEFAULT_UI,
    name: t.name,
    colors,
    neutral: NEUTRAL[t.neutral] ?? "gray",
    font: t.font,
    look: k.look,
    radius: radii(k).button,
    border: typeof k.border === "number" ? k.border : 1,
    shadow,
    density: DENSITY[k.density] ?? "comfy",
    headWeight: k.weight,
    motion: k.motion,
  });
}

/** Everything the theme picker offers, given what's saved in this browser. */
export function libraryThemes(uiThemes: StoredUiTheme[], studioThemes: SavedTheme[]): LibraryTheme[] {
  // Theme Studio's untouched starters (never saved: updatedAt 0) aren't "yours". Saving a starter keeps its id.
  const untouched = (t: SavedTheme) => STUDIO_STARTERS.some((s) => s.id === t.id) && !t.updatedAt;
  const yours: LibraryTheme[] = [
    ...uiThemes.map((t) => ({ id: `ui-${t.id}`, label: t.settings.name, group: "yours" as const, settings: cleanSettings(t.settings), updatedAt: t.updatedAt })),
    ...studioThemes
      .filter((t) => !untouched(t))
      .map((t) => ({ id: `studio-${t.id}`, label: t.name, tag: "Theme Studio", group: "yours" as const, settings: fromStudioTheme(t), updatedAt: t.updatedAt })),
  ];
  return [DEFAULT_THEME, ...STARTER_THEMES, ...yours];
}

/** Read the stored ui themes, keeping only well-formed ones. */
export function readUiThemes(raw: string | null): StoredUiTheme[] {
  try {
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(list)) return [];
    return list
      .filter((t): t is StoredUiTheme => !!t && typeof t === "object" && typeof (t as StoredUiTheme).id === "string" && /^[\w-]{1,40}$/.test((t as StoredUiTheme).id))
      .map((t) => ({ id: t.id, settings: cleanSettings(t.settings), updatedAt: typeof t.updatedAt === "number" ? t.updatedAt : 0 }));
  } catch {
    return [];
  }
}

/**
 * ui.css for the preview frames: without the font @import and the uploaded font's @font-face (its
 * files aren't on this site; the preview loads them from the browser instead).
 */
export function previewCss(s: UiSettings): string {
  return uiCss(s)
    .replace(/^@import url\([^)]*\);\n/m, "")
    .replace(/@font-face \{[^}]*\}\n*/g, "");
}

/**
 * The Playground shows hover, focus and pressed without a mouse: the same rules again, with the
 * states as classes (.is-hover, .is-focus, .is-active). Only used inside the preview frame.
 */
export function forcedStatesCss(css: string): string {
  const rules: string[] = [];
  const re = /([^{}]*:(?:hover|focus-visible|focus|active)[^{}]*)\{([^{}]*)\}/g;
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(re)) {
    const selector = m[1]
      .trim()
      .replace(/:hover/g, ".is-hover")
      .replace(/:focus-visible|:focus(?![-\w])/g, ".is-focus")
      .replace(/:active/g, ".is-active");
    if (/@|\/\*/.test(selector)) continue;
    rules.push(`${selector} {${m[2]}}`);
  }
  return rules.join("\n");
}
