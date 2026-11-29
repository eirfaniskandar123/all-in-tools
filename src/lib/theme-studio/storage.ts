import type { ThemeInput } from "./palette";

export interface SavedTheme extends ThemeInput {
  id: string;
  updatedAt: number;
}

const KEY = "purpletab:themes";

export const STARTERS: SavedTheme[] = [
  { id: "starter-purpletab", name: "PurpleTab", brand: "#7c3aed", neutral: "zinc", radius: 0.75, font: "geist", updatedAt: 0 },
  { id: "starter-ocean", name: "Ocean dashboard", brand: "#2563eb", neutral: "slate", radius: 0.5, font: "inter", updatedAt: 0 },
  { id: "starter-forest", name: "Forest shop", brand: "#0d9488", neutral: "stone", radius: 0.25, font: "system", updatedAt: 0 },
];

/** Themes saved in this browser (localStorage). Never sent anywhere. */
export function loadThemes(): SavedTheme[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as SavedTheme[]) : null;
    return Array.isArray(list) && list.length ? list : STARTERS;
  } catch {
    return STARTERS;
  }
}

export function saveThemes(list: SavedTheme[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage blocked or full: themes stay for this visit only */
  }
}
