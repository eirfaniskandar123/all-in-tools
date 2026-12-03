/**
 * ui.css versions. A new version adds components or classes (never removes or renames them), so a
 * file made with an older version keeps working but doesn't style what came later. Each ui.css says
 * its version in its first line and as --ui-version; files from before versions say nothing (1).
 */
export const UI_VERSION = 2;

export interface Release {
  v: number;
  date: string;
  title: string;
  /** What changed; links point at the docs. */
  items: { text: string; href?: string; isNew?: boolean }[];
  /** "Version 2 adds …": what an older file is missing. */
  adds?: string;
  /** Short labels for the "What's new" card: [label, note, href]. */
  highlights?: [string, string, string][];
}

export const RELEASES: Release[] = [
  {
    v: 2,
    date: "December 2026",
    title: "Select menu, Colour field and utilities",
    adds: "the Select menu, the Colour field and the utility classes",
    items: [
      { text: "Select menu: a dropdown with search, colour dots, groups and notes, built on a normal <select>.", href: "/components/select-menu", isNew: true },
      { text: "Colour field: a colour swatch with its hex code and your theme's colours.", href: "/components/colour-field", isNew: true },
      { text: "Utilities: background, text and border colours in every shade (your own colours too), text sizes, weights, corners, shadows and borders, with sm: to xxl: versions and hover: and focus: versions.", href: "/components/utilities", isNew: true },
      { text: "Theme Builder: choose which utilities go in your ui.css, with the size each one adds." },
      { text: "Everything from version 1 is unchanged." },
    ],
    highlights: [
      ["Select menu", "Search, dots, groups", "/components/select-menu"],
      ["Colour field", "Swatch and hex code", "/components/colour-field"],
      ["Utilities", "Shades, text, corners, md:", "/components/utilities"],
    ],
  },
  {
    v: 1,
    date: "2 December 2026",
    title: "First release",
    items: [{ text: "46 components for Bootstrap and Tailwind, as Blade and HTML. Your own colours and your own font came later in version 1 and need no new file." }],
  },
];

/** The version a ui.css was made with. Files made before versions were added are version 1. */
export function readVersion(css: string): number {
  const head = css.slice(0, 40_000);
  const v = head.match(/--ui-version:\s*(\d+)\s*;/)?.[1] ?? head.match(/^\/\*! ui\.css[^\n]*· version (\d+) ·/)?.[1];
  const n = v ? Number(v) : 1;
  return Number.isFinite(n) && n >= 1 && n < 1000 ? n : 1;
}
