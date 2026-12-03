"use client";

import { TriangleAlert, Upload, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { readFontFiles, type StoredFont } from "@/lib/ui-theme/font-files";
import { customFamily } from "@/lib/ui-theme/settings";
import { cn } from "@/lib/utils";
import { selectCls } from "./controls";
import type { Builder } from "./useBuilder";

const WEIGHTS: [number, string][] = [
  [100, "Thin 100"],
  [200, "Extra light 200"],
  [300, "Light 300"],
  [400, "Regular 400"],
  [500, "Medium 500"],
  [600, "Semibold 600"],
  [700, "Bold 700"],
  [800, "Extra bold 800"],
  [900, "Black 900"],
];

/** Loads the uploaded font into this page too (for the text sizes sample), and takes it out again. */
export function usePageFont(font: StoredFont | null) {
  useEffect(() => {
    if (!font || typeof FontFace === "undefined") return;
    const added: FontFace[] = [];
    for (const f of font.faces) {
      try {
        const ff = new FontFace(customFamily(font), f.data.slice(0), { weight: f.variable ? "100 900" : String(f.weight), style: f.style });
        document.fonts.add(ff);
        added.push(ff);
        void ff.load().catch(() => undefined);
      } catch {
        /* a file the browser can't read: the sample falls back */
      }
    }
    return () => added.forEach((ff) => document.fonts.delete(ff));
  }, [font]);
}

/** The font for the preview frames, or null. Stable while the files don't change. */
export function usePreviewFont(b: Builder) {
  const files = b.settings.font === "custom" ? b.fontFiles : null;
  return useMemo(
    () => (files ? { family: customFamily(files), faces: files.faces.map((f) => ({ weight: f.variable ? "100 900" : f.weight, style: f.style, data: f.data })) } : null),
    [files],
  );
}

/** "Upload a font", and the uploaded font's name and files. */
export function FontUpload({ b }: { b: Builder }) {
  const s = b.settings;
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const files = b.fontFiles;
  const missing = s.font === "custom" && s.customFont && !files;

  const add = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    setProblem("");
    const { font, skipped } = await readFontFiles([...list]);
    setBusy(false);
    if (skipped.length) setProblem(`Not added: ${skipped.join("; ")}.`);
    if (!font) return;
    // More files for the font already here (like its Bold): add them to it.
    if (files) {
      const added = font.faces.filter((f) => !files.faces.some((x) => x.file === f.file));
      const faces = [...files.faces, ...added].slice(0, 8).sort((a, x) => a.weight - x.weight || a.style.localeCompare(x.style));
      if (files.faces.length + added.length > 8) setProblem("A font can have up to 8 files; the rest weren't added.");
      return b.setFontFiles({ ...files, faces });
    }
    // Files added again for a theme that names them: keep the name and weights set before.
    const known = s.customFont;
    if (known && font.faces.every((f) => known.faces.some((k) => k.file === f.file))) {
      font.family = known.family;
      font.faces = font.faces.map((f) => ({ ...f, ...known.faces.find((k) => k.file === f.file)!, data: f.data }));
    }
    await b.setFontFiles(font);
  };
  const editFace = (file: string, patch: Partial<StoredFont["faces"][number]>) => files && b.setFontFiles({ ...files, faces: files.faces.map((f) => (f.file === file ? { ...f, ...patch } : f)) });

  return (
    <div className="flex flex-col gap-2.5">
      <input
        ref={input}
        type="file"
        multiple
        accept=".woff2,.woff,.ttf,.otf"
        className="sr-only"
        aria-label="Upload your font files"
        onChange={(e) => {
          void add(e.target.files);
          e.target.value = "";
        }}
      />
      {!files && !missing && (
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-medium hover:border-primary/60 disabled:opacity-60">
          <Upload className="size-4" aria-hidden="true" /> {busy ? "Reading…" : "Upload a font"}
        </button>
      )}

      {missing && s.customFont && (
        <div role="status" className="flex flex-col gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-[13px]">
          <p className="flex gap-2">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              This theme uses <b>{s.customFont.family}</b>, but its files aren&apos;t in this browser, so the preview shows a stand-in font. Your ui.css is fine. Add the same files to see them:{" "}
              <span className="font-mono text-xs">{s.customFont.faces.map((f) => f.file).join(", ")}</span>.
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => input.current?.click()} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium hover:border-primary/60">
              <Upload className="size-3.5" aria-hidden="true" /> Add the files
            </button>
            <button type="button" onClick={() => void b.setFontFiles(null)} className="h-8 rounded-md px-2.5 text-xs text-muted-foreground hover:text-foreground">
              Stop using this font
            </button>
          </div>
        </div>
      )}

      {files && (
        <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-surface p-3">
          <div className="flex items-end gap-2">
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted-foreground">
              Font name
              <input
                value={files.family}
                maxLength={60}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^A-Za-z0-9 ._-]/g, "");
                  if (/^[A-Za-z0-9]/.test(v)) b.renameFont(v);
                }}
                className={cn(selectCls, "w-full font-medium text-foreground")}
              />
            </label>
            <button type="button" onClick={() => void b.setFontFiles(null)} className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-destructive" aria-label="Remove the uploaded font">
              <X className="size-3.5" aria-hidden="true" /> Remove
            </button>
          </div>
          <ul className="flex flex-col gap-1.5" aria-label="Font files">
            {files.faces.map((f) => (
              <li key={f.file} className="flex flex-wrap items-center gap-2 text-xs">
                <span className="min-w-0 flex-1 truncate font-mono text-foreground" title={f.file}>
                  {f.file}
                </span>
                <select
                  className={cn(selectCls, "h-7 text-xs")}
                  value={f.variable ? "variable" : f.weight}
                  aria-label={`Weight of ${f.file}`}
                  onChange={(e) => editFace(f.file, e.target.value === "variable" ? { variable: true } : { variable: false, weight: Number(e.target.value) })}
                >
                  {WEIGHTS.map(([w, label]) => (
                    <option key={w} value={w}>
                      {label}
                    </option>
                  ))}
                  <option value="variable">Every weight (variable)</option>
                </select>
                <label className="inline-flex items-center gap-1 text-muted-foreground">
                  <input type="checkbox" checked={f.style === "italic"} onChange={(e) => editFace(f.file, { style: e.target.checked ? "italic" : "normal" })} />
                  Italic
                </label>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => input.current?.click()} className="self-start text-xs font-medium text-primary hover:underline">
            Add more files (like Bold)
          </button>
        </div>
      )}

      {problem && (
        <p role="alert" className="text-xs text-destructive">
          {problem}
        </p>
      )}
      {b.fontSaveFailed && <p className="text-xs text-muted-foreground">This browser won&apos;t keep the font files, so after a reload you&apos;ll need to add them again. Your theme is saved.</p>}
      <p className="text-xs text-muted-foreground">
        .woff2 works best; .woff, .ttf and .otf too (up to 5 MB each). Add one file per weight, like Regular and Bold. The files stay on your computer, and only use fonts you&apos;re allowed to use on a
        website.
      </p>
    </div>
  );
}
