import { buildScale, contrast, mix } from "../palette";
import { ink, isTemplate, plainSurfaces, type StudioTheme } from "./model";
import { flatten, parseColor } from "./template";

export interface Surface {
  bg: string;
  text: string;
  muted: string;
  link: string;
}

/** Page background, body text, grey text and links, before any "Fix text colours". */
export function baseSurfaces(t: StudioTheme): { light: Surface; dark: Surface } {
  if (isTemplate(t)) {
    const v = t.kit.tpl!.vars;
    const d = t.kit.tpl!.dark;
    const get = (o: typeof v, key: string, fallback: string) => parseColor(o[key]?.v) ?? parseColor(fallback)!;
    const lbg = get(v, "body-bg", "#ffffff").hex;
    const dbg = get(d, "body-bg", "#212529").hex;
    return {
      light: { bg: lbg, text: flatten(get(v, "body-color", "#212529"), lbg), muted: flatten(get(v, "secondary-color", "rgba(33,37,41,.75)"), lbg), link: flatten(get(v, "link-color", t.brand), lbg) },
      dark: { bg: dbg, text: flatten(get(d, "body-color", "#dee2e6"), dbg), muted: flatten(get(d, "secondary-color", "rgba(222,226,230,.75)"), dbg), link: flatten(get(d, "link-color", "#6ea8fe"), dbg) },
    };
  }
  const s = plainSurfaces(t);
  const sc = buildScale(t.brand);
  return {
    light: { bg: s.light.bg, text: s.light.text, muted: s.light.muted, link: sc["600"] },
    dark: { bg: s.dark.bg, text: s.dark.text, muted: s.dark.muted, link: sc["300"] },
  };
}

/** The colour nearest to fg that reaches the target contrast on bg (moving towards black or white). */
export function ensureContrast(fg: string, bg: string, target = 4.5) {
  const to = contrast(bg, "#000000") > contrast(bg, "#ffffff") ? "#000000" : "#ffffff";
  for (let i = 0; i <= 40; i++) {
    const c = mix(fg, to, i / 40);
    if (contrast(c, bg) >= target) return c;
  }
  return to;
}

/** Body and grey text moved just far enough to pass 4.5 : 1. */
export function fixedText(t: StudioTheme) {
  const s = baseSurfaces(t);
  return {
    light: { text: ensureContrast(s.light.text, s.light.bg), muted: ensureContrast(s.light.muted, s.light.bg) },
    dark: { text: ensureContrast(s.dark.text, s.dark.bg), muted: ensureContrast(s.dark.muted, s.dark.bg) },
  };
}

export function surfaces(t: StudioTheme) {
  const s = baseSurfaces(t);
  if (t.kit.fixText) {
    const f = fixedText(t);
    Object.assign(s.light, f.light);
    Object.assign(s.dark, f.dark);
  }
  return s;
}

export type Verdict = "pass" | "large" | "fail";
export const verdict = (ratio: number): Verdict => (ratio >= 4.5 ? "pass" : ratio >= 3 ? "large" : "fail");
export const VERDICT_LABEL: Record<Verdict, string> = { pass: "Pass", large: "Large text only", fail: "Hard to read" };

export interface Check {
  label: string;
  mode: "light" | "dark";
  fg: string;
  bg: string;
  ratio: number;
  verdict: Verdict;
}

export function checks(t: StudioTheme): Check[] {
  const s = surfaces(t);
  const list: [string, string, string, "light" | "dark"][] = [
    ["Body text", s.light.text, s.light.bg, "light"],
    ["Grey text", s.light.muted, s.light.bg, "light"],
    ["Links", s.light.link, s.light.bg, "light"],
  ];
  for (const c of t.kit.palette) list.push([`Text on ${c.name} button`, ink(c.hex), c.hex, "light"]);
  const dp = buildScale(t.brand)["400"];
  list.push(["Body text", s.dark.text, s.dark.bg, "dark"], ["Grey text", s.dark.muted, s.dark.bg, "dark"], ["Links", s.dark.link, s.dark.bg, "dark"], ["Text on primary button", ink(dp), dp, "dark"]);
  return list.map(([label, fg, bg, mode]) => {
    const ratio = contrast(fg, bg);
    return { label, mode, fg, bg, ratio, verdict: verdict(ratio) };
  });
}

/** True when body or grey text fails before fixing, so "Fix text colours" is worth offering. */
export function textNeedsFix(t: StudioTheme) {
  const s = baseSurfaces(t);
  return (["light", "dark"] as const).some((m) => contrast(s[m].text, s[m].bg) < 4.5 || contrast(s[m].muted, s[m].bg) < 4.5);
}
