"use client";

import { Download, Files, HardDrive, Layers, Loader2, TrendingDown, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { supportsAvif } from "@/lib/icon-refactor/encode";
import { buildSnippets, buildZip, generateFiles, planFiles } from "@/lib/icon-refactor/export";
import { formatBytes } from "@/lib/icon-refactor/render";
import type { EditSettings, ExportSettings, GeneratedFile, Preset, Size, Source } from "@/lib/icon-refactor/types";
import { AdSlot } from "@/components/AdSlot";
import { ExportOptions } from "../export/ExportOptions";
import { FileGroups } from "../export/FileGroups";
import { SnippetsCard } from "../export/SnippetsCard";
import { Button, cx } from "../ui";

function Stat({ icon, label, value, tone = "slate" }: { icon: ReactNode; label: string; value: string; tone?: "slate" | "green" | "red" }) {
  return (
    <div
      className={cx(
        "flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-sm shadow-black/20",
        tone === "green" ? "border-emerald-500/30" : tone === "red" ? "border-red-500/40" : "border-border",
      )}
    >
      <span
        className={cx(
          "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
          tone === "green" ? "bg-emerald-500/10 text-emerald-400" : tone === "red" ? "bg-red-500/10 text-red-400" : "bg-muted text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="truncate text-lg font-bold tabular-nums text-foreground">{value}</div>
      </div>
    </div>
  );
}

export function ExportStep({
  source,
  edit,
  presets,
  exp,
  onExp,
  customSizes,
  onCustomSizes,
  onBack,
}: {
  source: Source;
  edit: EditSettings;
  presets: Preset[];
  exp: ExportSettings;
  onExp: (patch: Partial<ExportSettings>) => void;
  customSizes: Size[];
  onCustomSizes: (s: Size[]) => void;
  onBack: () => void;
}) {
  const [files, setFiles] = useState<GeneratedFile[]>([]);
  const [busy, setBusy] = useState(true);
  const [zipping, setZipping] = useState(false);
  const [avifOk, setAvifOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supportsAvif().then(setAvifOk);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setBusy(true);
    const t = setTimeout(async () => {
      try {
        const avif = await supportsAvif();
        const plan = planFiles(presets, exp, avif);
        const out = await generateFiles(source, plan, presets, edit, exp, () => cancelled);
        if (!cancelled) {
          setFiles(out);
          setError(null);
          setBusy(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Export failed");
          setBusy(false);
        }
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [source, presets, edit, exp]);

  const urls = useMemo(() => new Map(files.map((f) => [f.key, URL.createObjectURL(f.blob)])), [files]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const snippets = useMemo(() => buildSnippets(files), [files]);
  const total = files.reduce((a, f) => a + f.bytes, 0);
  const saved = !source.isSvg && source.bytes > total ? 1 - total / source.bytes : 0;
  const webpVsPng = useMemo(() => {
    const png = new Map(files.filter((f) => f.format === "png").map((f) => [`${f.presetId}|${f.w}x${f.h}`, f.bytes]));
    let a = 0;
    let b = 0;
    for (const f of files) {
      const p = f.format === "webp" ? png.get(`${f.presetId}|${f.w}x${f.h}`) : undefined;
      if (p !== undefined) {
        a += p;
        b += f.bytes;
      }
    }
    return a > 0 ? 1 - b / a : null;
  }, [files]);
  const over = files.filter((f) => f.overBudget).length;

  async function download() {
    setZipping(true);
    try {
      const blob = await buildZip(files, snippets);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${source.name.replace(/\.[^.]+$/, "") || "icons"}-icons.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } finally {
      setZipping(false);
    }
  }

  return (
    <div className="fade-in space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Export your icons</h1>
          <p className="mt-1 text-muted-foreground">Check the files, pick formats and compression, then download one ZIP with everything.</p>
        </div>
        <Button variant="primary" className="px-6 py-3" disabled={busy || zipping || !files.length} onClick={download}>
          {zipping || busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
          Download ZIP
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={<Files className="h-4 w-4" />} label="Files" value={busy && !files.length ? "…" : String(files.length)} />
        <Stat icon={<Layers className="h-4 w-4" />} label="Placements" value={String(presets.length)} />
        <Stat
          icon={<HardDrive className="h-4 w-4" />}
          label={saved > 0 ? `Total · ${Math.round(saved * 100)}% smaller` : "Total size"}
          value={files.length ? formatBytes(total) : "…"}
          tone={saved > 0 ? "green" : "slate"}
        />
        {over > 0 ? (
          <Stat icon={<TriangleAlert className="h-4 w-4" />} label="Over target" value={`${over} file${over === 1 ? "" : "s"}`} tone="red" />
        ) : (
          <Stat
            icon={<TrendingDown className="h-4 w-4" />}
            label="WebP vs PNG"
            value={webpVsPng !== null && webpVsPng > 0 ? `${Math.round(webpVsPng * 100)}% smaller` : "—"}
            tone={webpVsPng !== null && webpVsPng > 0 ? "green" : "slate"}
          />
        )}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_420px]">
        <div className="min-w-0 space-y-6">
          <FileGroups files={files} presets={presets} urls={urls} source={source} edit={edit} busy={busy} />
          <SnippetsCard snippets={snippets} />
          <AdSlot id="export" />
        </div>
        <div>
          <ExportOptions
            exp={exp}
            onExp={onExp}
            avifOk={avifOk}
            presets={presets}
            files={files}
            customSizes={customSizes}
            onCustomSizes={onCustomSizes}
            busy={busy}
            zipping={zipping}
            error={error}
            onDownload={download}
            onBack={onBack}
          />
        </div>
      </div>
    </div>
  );
}
