"use client";

import { useCallback, useEffect, useState } from "react";
import { UI_THEMES_KEY, readUiThemes, fromStudioTheme, type StoredUiTheme } from "@/lib/ui-theme/library";
import { DEFAULT_UI, cleanSettings, type UiSettings } from "@/lib/ui-theme/settings";
import { STARTERS as STUDIO_STARTERS, loadThemes, type SavedTheme } from "@/lib/theme-studio/storage";
import { clearThemeSeed, takeThemeSeed } from "@/lib/store/handoff";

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
    if (seed) {
      clearThemeSeed();
      start(stored, { ...DEFAULT_UI, name: "From my palette", colors: { ...DEFAULT_UI.colors, primary: seed } });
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

  const update = useCallback((patch: Partial<UiSettings>) => setSettings((s) => cleanSettings({ ...s, ...patch })), []);
  const replace = useCallback((s: UiSettings, keepName = true) => setSettings((cur) => cleanSettings({ ...s, name: keepName ? cur.name : s.name })), []);

  return {
    ready,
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
    remove: () => {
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
