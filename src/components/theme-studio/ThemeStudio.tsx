"use client";

import { FileUp, Plus, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TARGET_LABEL } from "@/lib/theme-studio/kit/guide";
import { readThemeJson } from "@/lib/theme-studio/kit/kit";
import { PRESETS, isTemplate, withKit, type KitSettings, type Preset, type Project, type StudioTheme } from "@/lib/theme-studio/kit/model";
import type { TemplateInfo } from "@/lib/theme-studio/kit/template";
import { FONTS, NEUTRALS, importTheme } from "@/lib/theme-studio/palette";
import { STARTERS, loadThemes, saveThemes, type SavedTheme } from "@/lib/theme-studio/storage";
import { clearThemeSeed, takeThemeSeed } from "@/lib/store/handoff";
import { stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ComponentsTab } from "./ComponentsTab";
import { InstallTab } from "./InstallTab";
import { Stage } from "./Stage";
import { Group, StyleSettings } from "./StyleSettings";
import { TabBar, panelProps } from "./TabBar";
import { StudioContext, applyTemplate, normalise, setBrand, type PageTab, type StageTab, type Studio } from "./studio";

const PROJECTS: { value: Project; label: string }[] = [
  { value: "vite", label: TARGET_LABEL.vite },
  { value: "cdn", label: TARGET_LABEL.cdn },
  { value: "html", label: TARGET_LABEL.html },
  { value: "other", label: TARGET_LABEL.other },
];

/** The fields that make up a theme, for "has it changed since it was saved?" */
const snapshot = (t: StudioTheme) => JSON.stringify([t.name, t.brand, t.neutral, t.font, t.kit]);

const cornerLabel = (k: KitSettings) => (k.perPart ? "Mixed corners" : k.preset === "custom" ? `${k.radius}px corners` : `${k.preset.charAt(0).toUpperCase()}${k.preset.slice(1)} corners`);

function themeSummary(s: SavedTheme) {
  const t = withKit(s);
  const font = t.kit.fontSource === "upload" && t.kit.customFont ? t.kit.customFont.family : t.kit.fontSource === "template" ? "Template font" : FONTS[t.font].label;
  return `${isTemplate(t) ? "Template" : NEUTRALS[t.neutral].label} · ${cornerLabel(t.kit)} · ${font}`;
}

function MyThemes({
  themes,
  activeId,
  dirty,
  onOpen,
  onNew,
  onSave,
  onDelete,
  onImport,
}: {
  themes: SavedTheme[];
  activeId: string;
  dirty: boolean;
  onOpen: (t: SavedTheme) => void;
  onNew: () => void;
  onSave: () => void;
  onDelete: (id: string) => void;
  onImport: (text: string) => string | null;
}) {
  const [importing, setImporting] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const saved = themes.some((t) => t.id === activeId);
  const run = (value: string) => {
    const err = onImport(value);
    if (err) return setError(err);
    setImporting(false);
    setText("");
    setError("");
  };
  return (
    <Group
      title="My themes"
      hint={
        <Button variant="ghost" size="sm" onClick={onNew} className="-my-1.5">
          <Plus /> New
        </Button>
      }
    >
      <ul className="flex max-h-56 flex-col gap-1 overflow-y-auto">
        {themes.map((t) => (
          <li key={t.id} className="flex items-center gap-1">
            <button
              type="button"
              aria-pressed={t.id === activeId}
              onClick={() => onOpen(t)}
              className={cn(
                "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border p-2 text-left transition-[background-color,border-color] duration-200 ease-smooth",
                t.id === activeId ? "border-primary/50 bg-accent" : "border-transparent hover:bg-muted",
              )}
            >
              <span className="size-5 shrink-0 rounded-full ring-1 ring-border" style={{ background: t.brand }} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">{t.name}</span>
                <span className="truncate text-xs text-muted-foreground">{themeSummary(t)}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(t.id)}
              aria-label={`Delete ${t.name}`}
              className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground opacity-60 hover:bg-muted hover:text-foreground hover:opacity-100"
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button className="flex-1" size="sm" onClick={onSave} disabled={!dirty}>
          <Save /> {saved ? (dirty ? "Save changes" : "Saved") : "Save theme"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setImporting((v) => !v)} aria-expanded={importing}>
          <FileUp /> Import
        </Button>
      </div>
      {importing && (
        <div className="flex flex-col gap-2">
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/60 focus-within:ring-2 focus-within:ring-ring">
            <FileUp className="size-3.5" /> Open purpletab-theme.json
            <input
              type="file"
              accept=".json,application/json"
              className="sr-only"
              aria-label="Open purpletab-theme.json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                if (f.size > 2 * 1024 * 1024) return setError("That file is too big to be a theme file.");
                run(await f.text());
              }}
            />
          </label>
          <Label htmlFor="import-code">Paste your theme code</Label>
          <Textarea id="import-code" value={text} onChange={(e) => setText(e.target.value)} placeholder={"purpletab-theme.json, or code like\n$primary: #2563eb;\n--primary: #7c3aed;"} />
          {error && <p className="text-xs text-red-600 dark:text-red-300">{error}</p>}
          <Button size="sm" variant="secondary" onClick={() => run(text)} disabled={!text.trim()}>
            Use this code
          </Button>
        </div>
      )}
      <p className="text-xs text-muted-foreground">Saved in this browser only. Nothing is uploaded.</p>
    </Group>
  );
}

const presetFor = (px: number): Preset => (Object.keys(PRESETS) as (keyof typeof PRESETS)[]).find((p) => p !== "pill" && PRESETS[p] === px) ?? "custom";

export function ThemeStudio() {
  const [themes, setThemes] = useState<SavedTheme[]>(STARTERS);
  const [activeId, setActiveId] = useState<string>(STARTERS[0].id);
  const [theme, setThemeState] = useState<StudioTheme>(() => normalise(withKit(STARTERS[0])));
  const [tplCss, setTplCss] = useState("");
  const [fonts, setFonts] = useState<Map<string, ArrayBuffer>>(() => new Map());
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [stage, setStage] = useState<StageTab>("preview");
  const [page, setPage] = useState<PageTab>("style");

  const setTheme = useCallback((fn: (t: StudioTheme) => StudioTheme) => setThemeState((t) => normalise(fn(t))), []);
  const setKit = useCallback((patch: Partial<KitSettings>) => setTheme((t) => ({ ...t, kit: { ...t.kit, ...patch } })), [setTheme]);
  const setTemplate = useCallback(
    (info: TemplateInfo | null, css: string) => {
      setTplCss(css);
      if (info) setTheme((t) => applyTemplate(t, info));
    },
    [setTheme],
  );

  const open = (t: StudioTheme) => {
    setThemeState(normalise(t));
    setTplCss("");
  };

  const took = useRef(false);
  useEffect(() => {
    if (took.current) return;
    took.current = true;
    const list = loadThemes();
    setThemes(list);
    // A colour sent from Color palette starts a new, unsaved theme.
    const seed = takeThemeSeed();
    if (seed) {
      clearThemeSeed();
      setActiveId("");
      open(setBrand({ ...withKit(list[0]), name: "From image palette" }, seed));
      return;
    }
    setActiveId(list[0].id);
    open(withKit(list[0]));
  }, []);

  const saved = themes.find((t) => t.id === activeId);
  const dirty = !saved || snapshot(normalise(withKit(saved))) !== snapshot(theme);

  const persist = (list: SavedTheme[]) => {
    setThemes(list);
    saveThemes(list);
  };
  const save = () => {
    const entry: SavedTheme = { ...theme, id: saved?.id ?? `t-${Date.now()}`, updatedAt: Date.now() };
    persist(saved ? themes.map((t) => (t.id === saved.id ? entry : t)) : [entry, ...themes]);
    setActiveId(entry.id);
  };
  const newTheme = () => {
    const entry: SavedTheme = { ...normalise(withKit({ ...STARTERS[0], name: "Untitled theme" })), id: `t-${Date.now()}`, updatedAt: Date.now() };
    persist([entry, ...themes]);
    setActiveId(entry.id);
    open(withKit(entry));
  };
  const remove = (id: string) => {
    const list = themes.filter((t) => t.id !== id);
    const next = list.length ? list : STARTERS;
    persist(next);
    if (id === activeId) {
      setActiveId(next[0].id);
      open(withKit(next[0]));
    }
  };
  const doImport = (text: string): string | null => {
    const json = readThemeJson(text);
    if (json) {
      // A new, unsaved theme: saving it adds a list entry instead of overwriting the one that was open.
      setActiveId("");
      open(json);
      return null;
    }
    const got = importTheme(text);
    if (!got?.brand) return "No primary colour found. Paste purpletab-theme.json, or CSS, SCSS, Tailwind or Bootstrap code that sets a primary colour.";
    setActiveId("");
    const px = got.radius !== undefined ? Math.max(0, Math.min(20, Math.round(got.radius * 16))) : null;
    setTheme((t) => {
      const b = setBrand({ ...t, name: "Imported theme" }, got.brand!);
      return px === null ? b : { ...b, kit: { ...b.kit, radius: px, preset: presetFor(px), perPart: false } };
    });
    return null;
  };

  const studio: Studio = { theme, setTheme, setKit, tplCss, setTemplate, fonts, setFonts, mode, setMode, stage, setStage, page, setPage };
  const tpl = isTemplate(theme);
  const pageTabs = useMemo(
    () => [
      { id: "style" as const, label: "Style" },
      { id: "components" as const, label: "Components" },
      { id: "install" as const, label: "Use in your project" },
    ],
    [],
  );

  return (
    <StudioContext.Provider value={studio}>
      <div className="flex flex-col gap-5">
        <div className="motion-enter flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3 py-2">
          <TabBar label="Theme Studio" idPrefix="page" tabs={pageTabs} value={page} onChange={setPage} />
          <div className="flex min-w-0 items-center gap-2">
            <label htmlFor="project" className="shrink-0 text-xs font-medium text-muted-foreground">
              Your project
            </label>
            {tpl ? (
              <span id="project" className="truncate rounded-md bg-accent px-2.5 py-1.5 text-[13px] font-medium">
                {TARGET_LABEL.template}
              </span>
            ) : (
              <select
                id="project"
                value={theme.kit.project}
                onChange={(e) => setKit({ project: e.target.value as Project })}
                className="h-9 min-w-0 rounded-md border border-border bg-card px-2 text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {PROJECTS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {page === "style" && (
          <div {...panelProps("page", "style")} tabIndex={-1} className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:h-[calc(100dvh-2.5rem)] lg:min-h-[640px] lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
            <aside aria-label="Theme settings" style={stagger(1)} className="motion-enter order-2 min-h-0 overflow-hidden rounded-2xl border border-border bg-card lg:order-none lg:overflow-y-auto">
              <MyThemes
                themes={themes}
                activeId={activeId}
                dirty={dirty}
                onOpen={(t) => {
                  setActiveId(t.id);
                  open(withKit(t));
                }}
                onNew={newTheme}
                onSave={save}
                onDelete={remove}
                onImport={doImport}
              />
              <div className="border-t border-border">
                <StyleSettings />
              </div>
            </aside>
            <div style={stagger(2)} className="motion-enter order-1 flex min-h-0 flex-col lg:order-none">
              <Stage />
            </div>
          </div>
        )}
        {page === "components" && (
          <div {...panelProps("page", "components")} tabIndex={-1}>
            <ComponentsTab />
          </div>
        )}
        {page === "install" && (
          <div {...panelProps("page", "install")} tabIndex={-1}>
            <InstallTab />
          </div>
        )}
      </div>
    </StudioContext.Provider>
  );
}
