"use client";

import { Download, FileType, FolderTree, Gauge, Loader2, Ruler, Tag } from "lucide-react";
import { useMemo, useRef } from "react";
import { planFiles } from "@/lib/export";
import type { ExportSettings, Format, GeneratedFile, Preset, Size } from "@/lib/types";
import { SizeAdder, SizeChips } from "../steps/PlacementStep";
import { Button, Card, ImageAllInTag, PanelSection, Slider, cx } from "../ui";

const FORMATS: { id: Format; label: string; hint: string }[] = [
  { id: "png", label: "PNG", hint: "Lossless, works everywhere" },
  { id: "webp", label: "WebP", hint: "Much smaller, modern browsers & Android" },
  { id: "svg", label: "SVG", hint: "One scalable file per placement" },
  { id: "ico", label: "ICO", hint: "Classic favicon bundle (16/32/48)" },
  { id: "avif", label: "AVIF", hint: "Smallest, if your browser can encode it" },
];

const TOKENS = ["{name}", "{placement}", "{size}", "{scale}", "{format}"];

/** Folder tree of the ZIP with the number of files directly in each folder. */
function zipTree(files: GeneratedFile[]) {
  const counts = new Map<string, number>();
  for (const f of files) {
    const parts = f.path.split("/").slice(0, -1);
    for (let i = 1; i <= parts.length; i++) {
      const dir = parts.slice(0, i).join("/");
      if (!counts.has(dir)) counts.set(dir, 0);
    }
    const dir = parts.join("/");
    counts.set(dir, (counts.get(dir) ?? 0) + 1);
  }
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([dir, n]) => ({ dir, n, depth: dir.split("/").length - 1 }));
}

export function ExportOptions({
  exp,
  onExp,
  avifOk,
  presets,
  files,
  customSizes,
  onCustomSizes,
  busy,
  zipping,
  error,
  onDownload,
  onBack,
}: {
  exp: ExportSettings;
  onExp: (patch: Partial<ExportSettings>) => void;
  avifOk: boolean;
  presets: Preset[];
  files: GeneratedFile[];
  customSizes: Size[];
  onCustomSizes: (s: Size[]) => void;
  busy: boolean;
  zipping: boolean;
  error: string | null;
  onDownload: () => void;
  onBack: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const example = useMemo(() => planFiles(presets, exp, avifOk)[0]?.path, [presets, exp, avifOk]);
  const tree = useMemo(() => zipTree(files), [files]);

  const insertToken = (t: string) => {
    const el = input.current;
    const at = el?.selectionStart ?? exp.pattern.length;
    const next = exp.pattern.slice(0, at) + t + exp.pattern.slice(el?.selectionEnd ?? at);
    onExp({ pattern: next });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + t.length, at + t.length);
    });
  };

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <PanelSection icon={<FileType className="h-3.5 w-3.5" />} title="Formats" aside={<ImageAllInTag />}>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {FORMATS.map((f) => {
              const disabled = f.id === "avif" && !avifOk;
              const on = exp.formats[f.id] && !disabled;
              return (
                <label
                  key={f.id}
                  title={disabled ? "This browser can't encode AVIF yet (a WebAssembly encoder is on the roadmap)." : undefined}
                  className={cx(
                    "flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition",
                    disabled ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60" : on ? "border-blue-600 bg-blue-50" : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-blue-600"
                    checked={on}
                    disabled={disabled}
                    onChange={(e) => onExp({ formats: { ...exp.formats, [f.id]: e.target.checked } })}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900">{f.label}</span>
                    <span className="block text-[11px] leading-snug text-slate-500">{disabled ? "Not supported by this browser yet" : f.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="text-xs text-slate-500">Each placement only gets formats its platform supports (iOS app icons are always PNG).</p>
        </PanelSection>

        <PanelSection icon={<Gauge className="h-3.5 w-3.5" />} title="Compression" aside={<ImageAllInTag />}>
          <Slider label="Quality" min={0.4} max={1} step={0.01} value={exp.quality} display={`${Math.round(exp.quality * 100)}%`} onChange={(quality) => onExp({ quality })} />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 accent-blue-600"
                checked={exp.targetKB !== null}
                onChange={(e) => onExp({ targetKB: e.target.checked ? 50 : null })}
              />
              Target max size
            </label>
            <input
              type="number"
              min={1}
              aria-label="Target max size in KB"
              value={exp.targetKB ?? ""}
              disabled={exp.targetKB === null}
              onChange={(e) => onExp({ targetKB: Math.max(1, Number(e.target.value) || 1) })}
              className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-center disabled:bg-slate-50 disabled:text-slate-400"
            />
            <span className="text-slate-500">KB per file</span>
          </div>
          <p className="text-xs text-slate-500">WebP and AVIF lower their quality until they fit. PNG is lossless, so oversized PNGs are flagged in red.</p>
        </PanelSection>

        <PanelSection icon={<Ruler className="h-3.5 w-3.5" />} title="Extra sizes" aside={<ImageAllInTag />}>
          {customSizes.length > 0 ? (
            <SizeChips sizes={customSizes} onRemove={(i) => onCustomSizes(customSizes.filter((_, j) => j !== i))} />
          ) : (
            <p className="text-xs text-slate-500">Need another size? Add any width × height; files go into custom/.</p>
          )}
          <SizeAdder onAdd={(s) => !customSizes.some((c) => c.w === s.w && c.h === s.h) && onCustomSizes([...customSizes, s])} />
        </PanelSection>

        <PanelSection icon={<Tag className="h-3.5 w-3.5" />} title="File naming">
          <input
            ref={input}
            value={exp.pattern}
            onChange={(e) => onExp({ pattern: e.target.value })}
            aria-label="File naming pattern"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-1.5">
            {TOKENS.map((t) => (
              <button
                key={t}
                onClick={() => insertToken(t)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 hover:border-blue-300 hover:bg-blue-50"
              >
                {t}
              </button>
            ))}
            {exp.pattern !== "{name}" && (
              <button onClick={() => onExp({ pattern: "{name}" })} className="text-[11px] font-medium text-blue-600 hover:underline">
                Reset
              </button>
            )}
          </div>
          {example && (
            <p className="text-xs text-slate-500">
              Example: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">{example}</code>
            </p>
          )}
          <p className="text-xs text-slate-500">
            <code className="font-mono">{"{name}"}</code> keeps each platform&apos;s standard file names.
          </p>
        </PanelSection>

        <PanelSection icon={<FolderTree className="h-3.5 w-3.5" />} title="ZIP contents">
          <ul className="max-h-48 space-y-0.5 overflow-auto font-mono text-xs">
            {tree.map((t) => (
              <li key={t.dir} className="flex items-center justify-between gap-2 text-slate-700" style={{ paddingLeft: t.depth * 14 }}>
                <span className="truncate">{t.dir.split("/").pop()}/</span>
                {t.n > 0 && <span className="shrink-0 text-slate-400">{t.n} file{t.n === 1 ? "" : "s"}</span>}
              </li>
            ))}
            {!tree.length && <li className="text-slate-400">Generating…</li>}
          </ul>
          <p className="text-xs text-slate-500">Plus code snippets, Contents.json and a README.</p>
        </PanelSection>
      </Card>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex gap-3">
        <Button onClick={onBack} className="px-6 py-3">Back</Button>
        <Button variant="primary" className="flex-1 py-3 text-base" disabled={busy || zipping || !files.length} onClick={onDownload}>
          {zipping || busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
          Download ZIP
        </Button>
      </div>
    </div>
  );
}
