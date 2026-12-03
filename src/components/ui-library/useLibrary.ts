"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { readSettings } from "@/lib/ui-theme/css";
import { DEFAULT_THEME, LIBRARY_PREFS_KEY, UI_THEMES_KEY, libraryThemes, previewCss, readUiThemes, type LibraryTheme, type StoredUiTheme } from "@/lib/ui-theme/library";
import { loadThemes } from "@/lib/theme-studio/storage";
import type { Framework } from "@/lib/ui-theme/tailwind-native";
import { loadFontFiles, type StoredFont } from "@/lib/ui-theme/font-files";
import { customFamily } from "@/lib/ui-theme/settings";
import type { PreviewFont } from "./BootstrapFrame";

export type Lang = "blade" | "html";
export type Mode = "light" | "dark";

interface Prefs {
  theme: string;
  mode: Mode;
  lang: Lang;
  fw: Framework;
}
const DEFAULT_PREFS: Prefs = { theme: "default", mode: "light", lang: "blade", fw: "bootstrap" };

function readPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(LIBRARY_PREFS_KEY) ?? "{}") as Partial<Prefs>;
    return {
      theme: typeof p.theme === "string" ? p.theme : DEFAULT_PREFS.theme,
      mode: p.mode === "dark" ? "dark" : "light",
      lang: p.lang === "html" ? "html" : "blade",
      fw: p.fw === "tailwind" ? "tailwind" : "bootstrap",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

/**
 * The component library's shared state: which theme the examples show in, light or dark, and
 * Blade or HTML code. Remembered in this browser. The default look needs nothing saved.
 */
export function useLibrary() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [uiThemes, setUiThemes] = useState<StoredUiTheme[]>([]);
  const [themes, setThemes] = useState<LibraryTheme[]>(() => libraryThemes([], []));

  useEffect(() => {
    let stored: StoredUiTheme[] = [];
    try {
      stored = readUiThemes(localStorage.getItem(UI_THEMES_KEY));
    } catch {
      /* storage blocked: only the built-in themes */
    }
    setUiThemes(stored);
    setThemes(libraryThemes(stored, loadThemes()));
    setPrefs(readPrefs());
  }, []);

  const update = useCallback((patch: Partial<Prefs>) => {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      try {
        localStorage.setItem(LIBRARY_PREFS_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: the choice lasts for this visit */
      }
      return next;
    });
  }, []);

  /** Open a ui.css: read the settings in its header, save it as one of "your themes", and show it. */
  const openFile = useCallback(
    async (file: File): Promise<string | null> => {
      if (file.size > 2_000_000) return "That file is too big to be a ui.css.";
      const settings = readSettings(await file.text());
      if (!settings) return "That file has no Theme Builder settings. Choose a ui.css made with Theme Builder.";
      const entry: StoredUiTheme = { id: `file-${Date.now().toString(36)}`, settings, updatedAt: Date.now() };
      const next = [entry, ...uiThemes].slice(0, 20);
      try {
        localStorage.setItem(UI_THEMES_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: the theme is shown for this visit only */
      }
      setUiThemes(next);
      setThemes(libraryThemes(next, loadThemes()));
      update({ theme: `ui-${entry.id}` });
      return null;
    },
    [uiThemes, update],
  );

  const theme = themes.find((t) => t.id === prefs.theme) ?? DEFAULT_THEME;
  const css = useMemo(() => previewCss(theme.settings), [theme]);

  // A theme made in Theme Builder with an uploaded font: its files are kept in this browser.
  const [fontFiles, setFontFiles] = useState<StoredFont | null>(null);
  const fontThemeId = theme.settings.font === "custom" && theme.id.startsWith("ui-") ? theme.id.slice(3) : null;
  useEffect(() => {
    setFontFiles(null);
    if (!fontThemeId) return;
    let live = true;
    loadFontFiles(fontThemeId).then((f) => live && setFontFiles(f));
    return () => {
      live = false;
    };
  }, [fontThemeId]);
  const font = useMemo<PreviewFont | null>(() => {
    const cf = theme.settings.customFont;
    if (!fontFiles || !cf) return null;
    return { family: customFamily(cf), faces: fontFiles.faces.map((f) => ({ weight: cf.faces.find((x) => x.file === f.file)?.variable ? "100 900" : (cf.faces.find((x) => x.file === f.file)?.weight ?? f.weight), style: f.style, data: f.data })) };
  }, [fontFiles, theme.settings.customFont]);
  return { themes, theme, css, font, mode: prefs.mode, lang: prefs.lang, fw: prefs.fw, setFw: (fw: Framework) => update({ fw }), setTheme: (id: string) => update({ theme: id }), setMode: (mode: Mode) => update({ mode }), setLang: (lang: Lang) => update({ lang }), openFile };
}

export type Library = ReturnType<typeof useLibrary>;
