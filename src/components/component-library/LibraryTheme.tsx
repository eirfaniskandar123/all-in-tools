"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import { themeCss } from "@/lib/theme-studio/kit/css";
import { withKit, type StudioTheme } from "@/lib/theme-studio/kit/model";
import { STARTERS, loadThemes, type SavedTheme } from "@/lib/theme-studio/storage";
import type { PreviewTheme } from "./ExampleCard";

const KEY = "purpletab:library-theme";

/**
 * The theme the component library is shown in: PurpleTab's starter theme, or one of the
 * themes saved in Theme Studio in this browser. The choice is remembered in this browser.
 */
export function useLibraryTheme() {
  const [themes, setThemes] = useState<SavedTheme[]>(STARTERS);
  const [id, setIdState] = useState(STARTERS[0].id);
  const [mode, setMode] = useState<"light" | "dark">("light");

  useEffect(() => {
    const list = loadThemes();
    setThemes(list);
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && list.some((t) => t.id === saved)) setIdState(saved);
    } catch {
      /* storage blocked: use the first theme */
    }
  }, []);

  const setId = (next: string) => {
    setIdState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };

  const theme: StudioTheme = useMemo(() => withKit(themes.find((t) => t.id === id) ?? themes[0] ?? STARTERS[0]), [themes, id]);
  const preview: PreviewTheme = useMemo(() => ({ css: themeCss(theme, { preview: true }), mode }), [theme, mode]);
  const colors = useMemo(() => theme.kit.palette.map((p) => p.name), [theme]);
  return { themes, id, setId, mode, setMode, theme, preview, colors };
}

export type LibraryTheme = ReturnType<typeof useLibraryTheme>;

/** "Show in: [theme] · Light / Dark · Make your own theme" */
export function ThemeBar({ lib }: { lib: LibraryTheme }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-card px-4 py-3">
      <label className="flex min-w-0 items-center gap-2 text-sm">
        <span className="shrink-0 text-muted-foreground">Show in</span>
        <span className="size-4 shrink-0 rounded-full ring-1 ring-border" style={{ background: lib.theme.brand }} aria-hidden="true" />
        <select
          value={lib.id}
          onChange={(e) => lib.setId(e.target.value)}
          aria-label="Theme for the previews"
          className="h-9 min-w-0 rounded-md border border-border bg-card px-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {lib.themes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <Segmented
        className="w-36"
        label="Preview mode"
        value={lib.mode}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
        onChange={lib.setMode}
      />
      <Link href="/theme-studio" className="ml-auto text-sm font-medium text-primary hover:underline">
        Make your own theme →
      </Link>
    </div>
  );
}
