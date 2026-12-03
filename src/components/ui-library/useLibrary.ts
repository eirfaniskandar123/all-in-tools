"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { readFlavour, readSettings, uiCss } from "@/lib/ui-theme/css";
import { DEFAULT_THEME, LIBRARY_PREFS_KEY, SHOWN_THEME_EVENT, SHOWN_THEME_KEY, previewCss, readShownTheme, type LibraryTheme, type ShownTheme } from "@/lib/ui-theme/library";
import { UI_VERSION, readVersion } from "@/lib/ui-theme/versions";
import { downloadBlob } from "@/lib/image/process";
import { setThemeToOpen } from "@/lib/store/handoff";
import type { Framework } from "@/lib/ui-theme/tailwind-native";
import { loadFontFiles, type StoredFont } from "@/lib/ui-theme/font-files";
import { customFamily, type UiSettings } from "@/lib/ui-theme/settings";
import type { PreviewFont } from "./BootstrapFrame";

export type Lang = "blade" | "html";
export type Mode = "light" | "dark";

interface Prefs {
  mode: Mode;
  lang: Lang;
  fw: Framework;
}
const DEFAULT_PREFS: Prefs = { mode: "light", lang: "html", fw: "bootstrap" };
/** Version 2 made HTML the default code: an older saved "blade" is reset to HTML once. */
const PREFS_VERSION = 2;

function readPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(LIBRARY_PREFS_KEY) ?? "{}") as Partial<Prefs> & { v?: number };
    return {
      mode: p.mode === "dark" ? "dark" : "light",
      lang: p.v === PREFS_VERSION && p.lang === "blade" ? "blade" : "html",
      fw: p.fw === "tailwind" ? "tailwind" : "bootstrap",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function saveShown(t: ShownTheme | null) {
  try {
    if (t) sessionStorage.setItem(SHOWN_THEME_KEY, JSON.stringify(t));
    else sessionStorage.removeItem(SHOWN_THEME_KEY);
  } catch {
    /* storage blocked: the choice lasts for this page */
  }
  window.dispatchEvent(new Event(SHOWN_THEME_EVENT));
}

/** The shown ui.css's version, for parts of the page that don't hold the library (the sidebar). */
export function useShownVersion(): number | null {
  const [version, setVersion] = useState<number | null>(null);
  useEffect(() => {
    const read = () => {
      try {
        setVersion(readShownTheme(sessionStorage.getItem(SHOWN_THEME_KEY))?.version ?? null);
      } catch {
        setVersion(null);
      }
    };
    read();
    window.addEventListener(SHOWN_THEME_EVENT, read);
    return () => window.removeEventListener(SHOWN_THEME_EVENT, read);
  }, []);
  return version;
}

/**
 * The component library's shared state: the default look or your ui.css, light or dark, HTML or
 * Blade. Your ui.css is kept for this tab only; themes are saved in Theme Builder, not here.
 */
export function useLibrary() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [shown, setShown] = useState<ShownTheme | null>(null);
  const router = useRouter();

  useEffect(() => {
    try {
      setShown(readShownTheme(sessionStorage.getItem(SHOWN_THEME_KEY)));
    } catch {
      /* storage blocked: the default look */
    }
    setPrefs(readPrefs());
  }, []);

  const update = useCallback((patch: Partial<Prefs>) => {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      try {
        localStorage.setItem(LIBRARY_PREFS_KEY, JSON.stringify({ ...next, v: PREFS_VERSION }));
      } catch {
        /* storage blocked: the choice lasts for this visit */
      }
      return next;
    });
  }, []);

  const changeShown = useCallback((t: ShownTheme | null) => {
    setShown(t);
    saveShown(t);
  }, []);

  /** Show a ui.css: read the settings in its header. Kept for this tab, not saved as a theme. */
  const openFile = useCallback(
    async (file: File): Promise<{ problem: string } | { settings: UiSettings }> => {
      if (file.size > 2_000_000) return { problem: "That file is too big to be a ui.css." };
      const text = await file.text();
      const settings = readSettings(text);
      if (!settings) return { problem: "That file has no Theme Builder settings. Choose a ui.css made with Theme Builder." };
      changeShown({ settings, on: true, version: readVersion(text), flavour: readFlavour(text) });
      return { settings };
    },
    [changeShown],
  );

  const shownSettings = shown?.settings;
  const fileTheme = useMemo<LibraryTheme | null>(() => (shownSettings ? { id: "file", label: shownSettings.name || "My ui.css", settings: shownSettings } : null), [shownSettings]);
  const themes = useMemo(() => [DEFAULT_THEME, ...(fileTheme ? [fileTheme] : [])], [fileTheme]);
  const theme = shown?.on && fileTheme ? fileTheme : DEFAULT_THEME;
  const css = useMemo(() => previewCss(theme.settings), [theme]);

  // A theme made in Theme Builder with an uploaded font: its files are kept in this browser.
  const [fontFiles, setFontFiles] = useState<StoredFont | null>(null);
  const fontThemeId = theme.id === "file" && theme.settings.font === "custom" ? (shown?.themeId ?? null) : null;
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
  return {
    themes,
    theme,
    /** The ui.css kept for this tab (showing or not). */
    file: fileTheme,
    css,
    font,
    mode: prefs.mode,
    lang: prefs.lang,
    fw: prefs.fw,
    setFw: (fw: Framework) => update({ fw }),
    /** "default" or "file". */
    setTheme: (id: string) => shown && changeShown({ ...shown, on: id === "file" }),
    /** Forget the ui.css: back to the default look. */
    clearFile: () => changeShown(null),
    setMode: (mode: Mode) => update({ mode }),
    setLang: (lang: Lang) => update({ lang }),
    /** The version of the ui.css kept for this tab, or null with none. */
    fileVersion: shown ? shown.version : null,
    /** The kept ui.css, made again with this version: same settings, so the same look. */
    downloadUpdated: () => {
      if (!shown) return;
      downloadBlob(new Blob([uiCss(shown.settings, shown.flavour)], { type: "text/css" }), "ui.css");
      changeShown({ ...shown, version: UI_VERSION });
    },
    /** Open the kept ui.css in Theme Builder, to change it before downloading. */
    openInBuilder: () => {
      if (!shown) return;
      setThemeToOpen(shown.settings, shown.flavour);
      router.push("/theme-builder");
    },
    openFile,
  };
}

export type Library = ReturnType<typeof useLibrary>;
