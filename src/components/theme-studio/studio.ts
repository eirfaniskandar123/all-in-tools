"use client";

import { createContext, useContext } from "react";
import { cleanTemplate, defaultKit, plainPalette, radii, type KitSettings, type StudioTheme } from "@/lib/theme-studio/kit/model";
import { toPx, type TemplateInfo } from "@/lib/theme-studio/kit/template";

export type StageTab = "preview" | "colours" | "read" | "tpl" | "file";
export type PageTab = "style" | "components" | "install";

export interface Studio {
  theme: StudioTheme;
  /** Change the theme. Keeps the brand colour and the old radius field in step with the kit. */
  setTheme: (fn: (t: StudioTheme) => StudioTheme) => void;
  setKit: (patch: Partial<KitSettings>) => void;
  /** The loaded template's CSS. Kept in memory only (it can be large). */
  tplCss: string;
  setTemplate: (info: TemplateInfo | null, css: string) => void;
  /** Uploaded font files by name. In memory only. */
  fonts: Map<string, ArrayBuffer>;
  setFonts: (m: Map<string, ArrayBuffer>) => void;
  mode: "light" | "dark";
  setMode: (m: "light" | "dark") => void;
  stage: StageTab;
  setStage: (s: StageTab) => void;
  page: PageTab;
  setPage: (p: PageTab) => void;
}

export const StudioContext = createContext<Studio | null>(null);

export function useStudio() {
  const s = useContext(StudioContext);
  if (!s) throw new Error("useStudio outside Theme Studio");
  return s;
}

/** Brand = palette[0]; radius (rem, used by the other exporters) follows the field corners. */
export function normalise(t: StudioTheme): StudioTheme {
  const brand = t.kit.palette[0]?.hex ?? t.brand;
  return { ...t, brand, radius: +(radii(t.kit).input / 16).toFixed(3) };
}

export const setBrand = (t: StudioTheme, hex: string): StudioTheme => ({ ...t, kit: { ...t.kit, palette: t.kit.palette.map((c, i) => (i === 0 ? { ...c, hex } : c)) } });

const clampR = (n: number) => Math.max(0, Math.min(24, Math.round(n)));

/** Switch a theme to a template: its colours, corners, font and size; everything else on "Template's". */
export function applyTemplate(t: StudioTheme, raw: TemplateInfo): StudioTheme {
  const k = t.kit;
  const info = cleanTemplate(raw) ?? raw;
  const mine = k.palette.filter((c) => c.custom && !info.colors.some((x) => x.name === c.name));
  const bR = toPx(info.radius.button);
  const iR = toPx(info.radius.input) ?? toPx(info.vars["border-radius"]?.v);
  const cR = toPx(info.radius.card) ?? toPx(info.vars["border-radius-lg"]?.v);
  const gR = toPx(info.radius.badge);
  return normalise({
    ...t,
    kit: {
      ...k,
      base: "template",
      tpl: info,
      palette: [...info.colors.map((c) => ({ name: c.name, hex: c.hex, def: c.hex })), ...mine],
      perPart: true,
      parts: { button: clampR(bR ?? 8), input: clampR(iR ?? 8), card: clampR(cR ?? 12), badge: clampR(gR ?? 6) },
      pills: { button: (bR ?? 0) >= 24, badge: (gR ?? 0) >= 20 },
      fontSource: info.font ? "template" : k.fontSource === "template" ? "builtin" : k.fontSource,
      size: info.size ? Math.round(info.size) : k.size,
      weight: info.weight ?? k.weight,
      shadow: "template",
      // The template keeps its own design until you pick a look.
      look: "classic",
      density: "template",
      border: "template",
      cardOutline: null,
    },
  });
}

/** Back to plain Bootstrap: Bootstrap's colours (keeping the brand and added colours) and the usual settings. */
export function plainState(t: StudioTheme): StudioTheme {
  const k = t.kit;
  const d = defaultKit(t.brand, 0.5);
  const mine = k.palette.filter((c) => c.custom && !(c.name in Object.fromEntries(d.palette.map((p) => [p.name, 1]))));
  return normalise({
    ...t,
    kit: {
      ...k,
      base: "plain",
      tpl: null,
      palette: [...plainPalette(t.brand), ...mine],
      perPart: false,
      shadow: "subtle",
      density: "default",
      border: 1,
      cardOutline: true,
      fontSource: k.fontSource === "template" ? "builtin" : k.fontSource,
    },
  });
}

const WEIGHT_WORDS: [RegExp, number][] = [
  [/thin|hairline/i, 100],
  [/extra-?light|ultra-?light/i, 200],
  [/light/i, 300],
  [/medium/i, 500],
  [/semi-?bold|demi-?bold/i, 600],
  [/extra-?bold|ultra-?bold/i, 800],
  [/black|heavy/i, 900],
  [/bold/i, 700],
];

/** Reads uploaded font files: family name and weight come from the file names (Satoshi-Bold.woff2). */
export async function readFontFiles(files: File[]) {
  const faces: { file: string; weight: number; style: "normal" | "italic"; data: ArrayBuffer }[] = [];
  const skipped: string[] = [];
  for (const f of files) {
    if (!/\.(woff2?|ttf|otf)$/i.test(f.name) || f.size > 5 * 1024 * 1024) {
      skipped.push(f.name);
      continue;
    }
    const name = f.name.replace(/[^\w.\-[\] ]/g, "_");
    const base = name.replace(/\.[^.]+$/, "");
    faces.push({ file: name, weight: (WEIGHT_WORDS.find(([r]) => r.test(base)) ?? [null, 400])[1], style: /italic/i.test(base) ? "italic" : "normal", data: await f.arrayBuffer() });
  }
  faces.sort((a, b) => a.weight - b.weight);
  const family =
    faces[0]?.file
      .replace(/\.[^.]+$/, "")
      .replace(/[-_ ]?(thin|hairline|extra-?light|ultra-?light|light|regular|book|normal|medium|semi-?bold|demi-?bold|extra-?bold|ultra-?bold|bold|black|heavy|italic|variable|vf|\[[^\]]*\])+$/gi, "")
      .replace(/[-_]+/g, " ")
      .replace(/['"\\]/g, "")
      .trim() || "My Font";
  return { family, faces, skipped };
}
