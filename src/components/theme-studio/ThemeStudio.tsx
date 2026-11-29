"use client";

import { Check, Copy, Download, FileUp, Info, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import { downloadBlob } from "@/lib/image/process";
import { EXPORTERS, getExporter, type ExportGroup } from "@/lib/theme-studio/exporters";
import {
  FONTS,
  NEUTRALS,
  STEPS,
  buildTheme,
  contrast,
  importTheme,
  toHex,
  type FontId,
  type NeutralId,
  type ThemeInput,
  type Tokens,
} from "@/lib/theme-studio/palette";
import { STARTERS, loadThemes, saveThemes, type SavedTheme } from "@/lib/theme-studio/storage";
import { clearThemeSeed, takeThemeSeed } from "@/lib/store/handoff";
import { stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

const BRANDS = [
  { label: "Violet", hex: "#7c3aed" },
  { label: "Indigo", hex: "#4f46e5" },
  { label: "Blue", hex: "#2563eb" },
  { label: "Teal", hex: "#0d9488" },
  { label: "Green", hex: "#16a34a" },
  { label: "Amber", hex: "#d97706" },
  { label: "Rose", hex: "#e11d48" },
  { label: "Slate", hex: "#475569" },
];

const RADII = [0, 0.25, 0.5, 0.75, 1];

function Panel({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-border px-5 py-4 first:border-t-0">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Preview({ m, radius, font }: { m: Tokens; radius: number; font: string }) {
  const vars = {
    "--x-bg": m.background,
    "--x-fg": m.foreground,
    "--x-card": m.card,
    "--x-muted": m.muted,
    "--x-muted-fg": m.mutedForeground,
    "--x-border": m.border,
    "--x-primary": m.primary,
    "--x-primary-fg": m.primaryForeground,
    "--x-accent": m.accent,
    "--x-accent-fg": m.accentForeground,
    "--x-destructive": m.destructive,
    "--x-r": `${radius}rem`,
    fontFamily: font,
  } as CSSProperties;
  const r = "rounded-[var(--x-r)]";
  return (
    <div style={vars} className="theme-preview grid gap-5 bg-[var(--x-bg)] p-6 text-[var(--x-fg)] sm:grid-cols-2">
      <div className={cn("flex flex-col gap-4 border border-[var(--x-border)] bg-[var(--x-card)] p-5", "rounded-[calc(var(--x-r)+4px)]")}>
        <div>
          <p className="text-base font-semibold">Create project</p>
          <p className="text-[13px] text-[var(--x-muted-fg)]">Deploy your new app in one click.</p>
        </div>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium">
          Name
          <input
            readOnly
            value="purpletab-web"
            className={cn("h-9 border border-[var(--x-border)] bg-[var(--x-bg)] px-2.5 text-[13px] font-normal text-[var(--x-fg)]", r)}
          />
        </label>
        <div className="flex flex-wrap justify-end gap-2">
          <span className={cn("inline-flex h-9 items-center border border-[var(--x-border)] px-3.5 text-[13px] font-medium", r)}>Cancel</span>
          <span className={cn("inline-flex h-9 items-center bg-[var(--x-destructive)] px-3.5 text-[13px] font-medium text-white", r)}>Delete</span>
          <span className={cn("inline-flex h-9 items-center bg-[var(--x-primary)] px-3.5 text-[13px] font-medium text-[var(--x-primary-fg)]", r)}>
            Deploy
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3.5">
        <div className={cn("flex gap-1 bg-[var(--x-muted)] p-1", "rounded-[calc(var(--x-r)+2px)]")}>
          <span className={cn("flex-1 bg-[var(--x-card)] py-1.5 text-center text-[13px] font-medium", r)}>Account</span>
          <span className="flex-1 py-1.5 text-center text-[13px] font-medium text-[var(--x-muted-fg)]">Password</span>
        </div>
        <div className={cn("flex gap-2.5 bg-[var(--x-accent)] p-3.5 text-[var(--x-accent-fg)]", "rounded-[calc(var(--x-r)+2px)]")}>
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p className="text-[13px] leading-relaxed">
            <strong className="font-semibold">Heads up.</strong> Your theme is applied to every component.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[var(--x-primary)] px-2.5 py-0.5 text-xs font-medium text-[var(--x-primary-fg)]">Default</span>
          <span className="rounded-full bg-[var(--x-muted)] px-2.5 py-0.5 text-xs font-medium">Secondary</span>
          <span className="rounded-full border border-[var(--x-border)] px-2.5 py-0.5 text-xs font-medium">Outline</span>
        </div>
        <div
          className={cn(
            "flex items-center justify-between gap-3 border border-[var(--x-border)] bg-[var(--x-card)] p-3.5",
            "rounded-[calc(var(--x-r)+2px)]",
          )}
        >
          <span>
            <span className="block text-[13px] font-medium">Email alerts</span>
            <span className="block text-xs text-[var(--x-muted-fg)]">Weekly summary</span>
          </span>
          <span aria-hidden="true" className="relative h-[22px] w-10 rounded-full bg-[var(--x-primary)]">
            <span className="absolute right-0.5 top-0.5 size-[18px] rounded-full bg-[var(--x-primary-fg)]" />
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs text-[var(--x-muted-fg)]">
            <span>Storage</span>
            <span>68%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--x-muted)]">
            <div className="h-full w-[68%] rounded-full bg-[var(--x-primary)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

const GROUPS: ExportGroup[] = ["Web", "Data", "Mobile"];

export function ThemeStudio() {
  const [themes, setThemes] = useState<SavedTheme[]>(STARTERS);
  const [activeId, setActiveId] = useState<string>(STARTERS[0].id);
  const [input, setInput] = useState<ThemeInput>(STARTERS[0]);
  const [mode, setMode] = useState<"light" | "dark">("dark");
  const [exportId, setExportId] = useState("tailwind4");
  const [copied, setCopied] = useState(false);
  const [hexDraft, setHexDraft] = useState(STARTERS[0].brand);
  const [importing, setImporting] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");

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
      setInput({ ...list[0], name: "From image palette", brand: seed });
      setHexDraft(seed);
      return;
    }
    setActiveId(list[0].id);
    setInput(list[0]);
    setHexDraft(list[0].brand);
  }, []);

  const theme = useMemo(() => buildTheme(input), [input]);
  const exporter = getExporter(exportId);
  const code = useMemo(() => exporter.build(theme), [exporter, theme]);
  const saved = themes.find((t) => t.id === activeId);
  const dirty = !saved || (["name", "brand", "neutral", "radius", "font"] as const).some((k) => saved[k] !== input[k]);

  const update = (patch: Partial<ThemeInput>) => {
    setInput((i) => ({ ...i, ...patch }));
    if (patch.brand) setHexDraft(patch.brand);
    setCopied(false);
  };

  const persist = (list: SavedTheme[]) => {
    setThemes(list);
    saveThemes(list);
  };

  const save = () => {
    const entry: SavedTheme = { ...input, id: saved?.id ?? `t-${Date.now()}`, updatedAt: Date.now() };
    persist(saved ? themes.map((t) => (t.id === saved.id ? entry : t)) : [entry, ...themes]);
    setActiveId(entry.id);
  };

  const newTheme = () => {
    const entry: SavedTheme = { ...input, name: "Untitled theme", id: `t-${Date.now()}`, updatedAt: Date.now() };
    persist([entry, ...themes]);
    setActiveId(entry.id);
    setInput(entry);
  };

  const remove = (id: string) => {
    const list = themes.filter((t) => t.id !== id);
    persist(list.length ? list : STARTERS);
    if (id === activeId) {
      const next = (list.length ? list : STARTERS)[0];
      setActiveId(next.id);
      setInput(next);
      setHexDraft(next.brand);
    }
  };

  const doImport = () => {
    const got = importTheme(importText);
    if (!got) {
      setImportError("No primary colour found. Paste CSS, SCSS, Tailwind or Bootstrap code that sets a primary colour.");
      return;
    }
    // A new, unsaved theme: saving it adds a list entry instead of overwriting the one that was open.
    update({ ...got, name: "Imported theme" });
    setActiveId("");
    setImporting(false);
    setImportText("");
    setImportError("");
  };

  const checks: { label: string; a: string; b: string }[] = [
    { label: "Button text · light", a: theme.light.primary, b: theme.light.primaryForeground },
    { label: "Button text · dark", a: theme.dark.primary, b: theme.dark.primaryForeground },
    { label: "Muted text · light", a: theme.light.mutedForeground, b: theme.light.background },
    { label: "Muted text · dark", a: theme.dark.mutedForeground, b: theme.dark.background },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start gap-6">
        <aside aria-label="Theme settings" className="motion-enter flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Panel
              title="My themes"
              aside={
                <Button variant="ghost" size="sm" onClick={newTheme}>
                  <Plus /> New
                </Button>
              }
            >
              <ul className="flex flex-col gap-1">
                {themes.map((t) => (
                  <li key={t.id} className="group flex items-center gap-1">
                    <button
                      type="button"
                      aria-pressed={t.id === activeId}
                      onClick={() => {
                        setActiveId(t.id);
                        setInput(t);
                        setHexDraft(t.brand);
                      }}
                      className={cn(
                        "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border p-2.5 text-left transition-[background-color,border-color] duration-200 ease-smooth",
                        t.id === activeId ? "border-primary/50 bg-accent" : "border-transparent hover:bg-muted",
                      )}
                    >
                      <span className="size-5 shrink-0 rounded-full ring-1 ring-border" style={{ background: t.brand }} />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">{t.name}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {NEUTRALS[t.neutral].label} · {t.radius}rem · {FONTS[t.font].label}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(t.id)}
                      aria-label={`Delete ${t.name}`}
                      className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground opacity-60 hover:bg-muted hover:text-foreground hover:opacity-100"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Button className="flex-1" size="sm" onClick={save} disabled={!dirty}>
                  <Save /> {saved ? (dirty ? "Save changes" : "Saved") : "Save theme"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setImporting((v) => !v)} aria-expanded={importing}>
                  <FileUp /> Import
                </Button>
              </div>
              {importing && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="import-code">Paste your theme code</Label>
                  <Textarea
                    id="import-code"
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder={"--primary: #7c3aed;\n$primary: #2563eb;\nprimary: Color(0xFF0D9488)"}
                  />
                  {importError && <p className="text-xs text-red-300">{importError}</p>}
                  <Button size="sm" variant="secondary" onClick={doImport} disabled={!importText.trim()}>
                    Use this code
                  </Button>
                </div>
              )}
              <p className="text-xs text-muted-foreground">Saved in this browser only. Nothing is uploaded.</p>
            </Panel>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Panel title="Name">
              <Input aria-label="Theme name" value={input.name} onChange={(e) => update({ name: e.target.value })} />
            </Panel>
            <Panel title="Brand colour">
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Brand colour presets">
                {BRANDS.map((b) => (
                  <button
                    key={b.hex}
                    type="button"
                    aria-label={b.label}
                    aria-pressed={input.brand.toLowerCase() === b.hex}
                    onClick={() => update({ brand: b.hex })}
                    className={cn(
                      "size-9 rounded-full border-2 border-card ring-1 ring-border transition-[transform,box-shadow] duration-200 ease-smooth hover:scale-110 active:scale-95",
                      input.brand.toLowerCase() === b.hex && "ring-2 ring-primary shadow-[0_0_16px_var(--glow)]",
                    )}
                    style={{ background: b.hex }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick any brand colour"
                  value={theme.brand}
                  onChange={(e) => update({ brand: e.target.value })}
                  className="size-10 shrink-0 cursor-pointer rounded-md border border-border bg-transparent"
                />
                <Input
                  aria-label="Brand colour code"
                  value={hexDraft}
                  className="font-mono"
                  onChange={(e) => {
                    setHexDraft(e.target.value);
                    const hex = toHex(e.target.value);
                    if (hex) setInput((i) => ({ ...i, brand: hex }));
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">Any CSS colour works: #hex, rgb(), hsl() or oklch().</p>
            </Panel>
            <Panel title="Neutral greys">
              <Segmented<NeutralId>
                label="Neutral greys"
                value={input.neutral}
                options={(Object.keys(NEUTRALS) as NeutralId[]).map((id) => ({ value: id, label: NEUTRALS[id].label }))}
                onChange={(neutral) => update({ neutral })}
              />
            </Panel>
            <Panel title="Corner radius">
              <Segmented
                label="Corner radius"
                value={String(input.radius)}
                options={RADII.map((r) => ({ value: String(r), label: String(r) }))}
                onChange={(v) => update({ radius: Number(v) })}
              />
            </Panel>
            <Panel title="Font">
              <Segmented<FontId>
                label="Font"
                value={input.font}
                options={(Object.keys(FONTS) as FontId[]).map((id) => ({ value: id, label: FONTS[id].label }))}
                onChange={(font) => update({ font })}
              />
            </Panel>
          </div>
        </aside>

        <section aria-label="Live preview" style={stagger(1)} className="motion-enter flex min-w-0 flex-[999_1_560px] flex-col gap-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <h2 className="text-sm font-semibold">Live preview</h2>
              <Segmented
                className="w-48"
                label="Preview mode"
                value={mode}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                ]}
                onChange={setMode}
              />
            </div>
            <Preview m={theme[mode]} radius={input.radius} font={FONTS[input.font].stack.join(", ")} />
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Brand scale</h2>
              <span className="text-xs text-muted-foreground">Generated in OKLCH from {theme.brand}</span>
            </div>
            <ul className="grid grid-cols-6 gap-2 sm:grid-cols-11">
              {STEPS.map((s) => (
                <li key={s} className="flex min-w-0 flex-col gap-1.5">
                  <span className="h-11 rounded-md ring-1 ring-white/5 transition-[background-color,transform] duration-300 ease-smooth hover:-translate-y-1" style={{ background: theme.scale[s] }} title={theme.scale[s]} />
                  <span className="text-center font-mono text-[11px] text-muted-foreground">{s}</span>
                </li>
              ))}
            </ul>
            <h3 className="pt-2 text-sm font-semibold">Readability</h3>
            <ul className="flex flex-wrap gap-2">
              {checks.map((c) => {
                const r = contrast(c.a, c.b);
                const verdict = r >= 4.5 ? "Pass" : r >= 3 ? "Large text only" : "Fail";
                return (
                  <li key={c.label} className="flex h-8 items-center gap-2 rounded-lg bg-muted px-2.5 text-xs">
                    <span className="font-medium">{c.label}</span>
                    <span className="font-mono">{r.toFixed(1)}:1</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-medium",
                        r >= 4.5 ? "bg-success-background text-success" : r >= 3 ? "bg-amber-500/15 text-amber-200" : "bg-red-500/15 text-red-200",
                      )}
                    >
                      {verdict}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>

      <section aria-labelledby="export-heading" style={stagger(2)} className="motion-enter overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-col gap-4 border-b border-border px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="export-heading" className="font-semibold">
              Export for your project
            </h2>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                {exporter.file} · {exporter.language}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? <Check className="text-success" /> : <Copy />} {copied ? "Copied" : "Copy"}
              </Button>
              <Button size="sm" onClick={() => downloadBlob(new Blob([code], { type: "text/plain" }), exporter.file)}>
                <Download /> Download
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {GROUPS.map((g) => (
              <div key={g} role="group" aria-label={`${g} formats`} className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-muted-foreground">{g}</span>
                {EXPORTERS.filter((e) => e.group === g).map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    aria-pressed={e.id === exportId}
                    onClick={() => {
                      setExportId(e.id);
                      setCopied(false);
                    }}
                    className={cn(
                      "h-8 rounded-md px-2.5 text-[13px] font-medium transition-[background-color,color,transform] duration-200 ease-smooth active:scale-95",
                      e.id === exportId ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Where: </span>
            {exporter.where}
          </p>
        </div>
        <pre key={exportId} className="motion-enter max-h-[480px] overflow-auto bg-surface p-5 font-mono text-[13px] leading-relaxed">
          <code>{code}</code>
        </pre>
      </section>
    </div>
  );
}
