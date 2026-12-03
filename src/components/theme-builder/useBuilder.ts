"use client";

import { useCallback, useEffect, useState } from "react";
import { UI_THEMES_KEY, readUiThemes, fromStudioTheme, type StoredUiTheme } from "@/lib/ui-theme/library";
import { DEFAULT_UI, cleanSettings, type UiSettings } from "@/lib/ui-theme/settings";
import { STARTERS as STUDIO_STARTERS, loadThemes, type SavedTheme } from "@/lib/theme-studio/storage";
import { clearThemeSeed, takeThemeSeed, takeThemeToOpen } from "@/lib/store/handoff";
import type { Flavour } from "@/lib/ui-theme/css";
import { themeFromPalette } from "@/lib/ui-theme/from-palette";
import { loadFontFiles, saveFontFiles, toCustomFont, type StoredFont } from "@/lib/ui-theme/font-files";

const newId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function persist(list: StoredUiTheme[]) {
  try {
    localStorage.setItem(UI_THEMES_KEY, JSON.stringify(list));
  } catch {
    /* storage blocked or full: the theme stays for this visit */
  }
}

/**
 * The theme being built, and the themes saved in this browser. Themes are saved in the same place
 * the component library reads, so they show there straight away. Theme Studio's saved themes are
 * offered too; opening one copies it (Theme Studio's own list is never changed).
 */
export function useBuilder() {
  const [themes, setThemes] = useState<StoredUiTheme[]>([]);
  const [studio, setStudio] = useState<SavedTheme[]>([]);
  const [id, setId] = useState("");
  const [settings, setSettings] = useState<UiSettings>(DEFAULT_UI);
  const [ready, setReady] = useState(false);
  /** The theme was just made from Color palette's colours. */
  const [fromPalette, setFromPalette] = useState(false);
  /** A ui.css sent from Components to change before downloading, and its format. */
  const [openedFrom, setOpenedFrom] = useState<Flavour | null>(null);
  /** The current theme's uploaded font files, kept in this browser. "missing": the theme names a font but its files aren't here. */
  const [fontFiles, setFontFilesState] = useState<StoredFont | null>(null);
  const [fontSaveFailed, setFontSaveFailed] = useState(false);

  const start = useCallback((list: StoredUiTheme[], s: UiSettings) => {
    const entry: StoredUiTheme = { id: newId(), settings: cleanSettings(s), updatedAt: Date.now() };
    const next = [entry, ...list];
    persist(next);
    setThemes(next);
    setId(entry.id);
    setSettings(entry.settings);
  }, []);

  useEffect(() => {
    let stored: StoredUiTheme[] = [];
    try {
      stored = readUiThemes(localStorage.getItem(UI_THEMES_KEY));
    } catch {
      /* storage blocked */
    }
    stored.sort((a, b) => b.updatedAt - a.updatedAt);
    setStudio(loadThemes().filter((t) => !(STUDIO_STARTERS.some((s) => s.id === t.id) && !t.updatedAt)));
    const seed = takeThemeSeed();
    const toOpen = takeThemeToOpen();
    if (toOpen) {
      start(stored, toOpen.settings);
      setOpenedFrom(toOpen.flavour);
    } else if (seed) {
      clearThemeSeed();
      start(stored, { ...DEFAULT_UI, name: "From my palette", ...themeFromPalette(seed) });
      setFromPalette(true);
    } else if (stored.length) {
      setThemes(stored);
      setId(stored[0].id);
      setSettings(stored[0].settings);
    } else start(stored, { ...DEFAULT_UI, name: "My theme" });
    setReady(true);
  }, [start]);

  // Save a moment after each change.
  useEffect(() => {
    if (!ready || !id) return;
    const t = setTimeout(() => {
      setThemes((list) => {
        const next = [{ id, settings, updatedAt: Date.now() }, ...list.filter((x) => x.id !== id)];
        persist(next);
        return next;
      });
    }, 300);
    return () => clearTimeout(t);
  }, [settings, id, ready]);

  // The font files belong to a theme: load them whenever another theme opens.
  useEffect(() => {
    if (!id) return;
    let live = true;
    setFontFilesState(null);
    setFontSaveFailed(false);
    loadFontFiles(id).then((f) => live && setFontFilesState(f));
    return () => {
      live = false;
    };
  }, [id]);

  const update = useCallback((patch: Partial<UiSettings>) => setSettings((s) => cleanSettings({ ...s, ...patch })), []);

  /** Use uploaded font files for this theme (or, with null, stop using them). */
  const setFontFiles = useCallback(
    async (font: StoredFont | null) => {
      setFontFilesState(font);
      setSettings((s) => cleanSettings(font ? { ...s, font: "custom", customFont: toCustomFont(font) } : { ...s, font: s.font === "custom" ? "inherit" : s.font, customFont: null }));
      setFontSaveFailed(!(await saveFontFiles(id, font)));
    },
    [id],
  );
  /** Rename the uploaded font (its files stay the same). */
  const renameFont = useCallback((family: string) => {
    setFontFilesState((f) => (f ? { ...f, family } : f));
    setSettings((s) => (s.customFont ? cleanSettings({ ...s, customFont: { ...s.customFont, family } }) : s));
  }, []);
  // Keep the stored copy's name in step with the theme's.
  useEffect(() => {
    if (!id || !fontFiles || !settings.customFont || fontFiles.family === settings.customFont.family) return;
    void saveFontFiles(id, { ...fontFiles, family: settings.customFont.family });
  }, [id, fontFiles, settings.customFont]);
  const replace = useCallback((s: UiSettings, keepName = true) => setSettings((cur) => cleanSettings({ ...s, name: keepName ? cur.name : s.name })), []);

  // Stored files only count when they are the files this theme's font names (opening another
  // ui.css into this theme can change the font).
  const cf = settings.customFont;
  const matchedFiles = fontFiles && cf && cf.faces.every((f) => fontFiles.faces.some((x) => x.file === f.file)) ? fontFiles : null;

  return {
    ready,
    fromPalette,
    openedFrom,
    settings,
    update,
    replace,
    themes,
    studio,
    id,
    open: (themeId: string) => {
      const t = themes.find((x) => x.id === themeId);
      if (!t) return;
      setId(t.id);
      setSettings(t.settings);
    },
    create: (s?: UiSettings) => start(themes, s ?? { ...DEFAULT_UI, name: "My theme" }),
    openStudio: (studioId: string) => {
      const t = studio.find((x) => x.id === studioId);
      if (t) start(themes, fromStudioTheme(t));
    },
    fontFiles: matchedFiles,
    fontSaveFailed,
    setFontFiles,
    renameFont,
    remove: () => {
      void saveFontFiles(id, null);
      const rest = themes.filter((x) => x.id !== id);
      if (!rest.length) return start([], { ...DEFAULT_UI, name: "My theme" });
      persist(rest);
      setThemes(rest);
      setId(rest[0].id);
      setSettings(rest[0].settings);
    },
  };
}

export type Builder = ReturnType<typeof useBuilder>;
