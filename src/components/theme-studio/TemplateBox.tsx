"use client";

import { FileUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { isTemplate } from "@/lib/theme-studio/kit/model";
import { TemplateError, parseTemplate, type TemplateInfo } from "@/lib/theme-studio/kit/template";
import { cn } from "@/lib/utils";
import { RichText } from "./CodeBlock";
import { plainState, useStudio } from "./studio";

export const fmtSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export const templateChips = (t: TemplateInfo) =>
  [
    `${t.colors.length} colours`,
    t.font ? `Font: ${t.font.name}` : null,
    t.size ? `Text ${Math.round(t.size)}px` : null,
    Object.keys(t.dark).length ? "Dark mode" : null,
    t.colorThemes.length ? `${t.colorThemes.length} colour themes` : null,
  ].filter((c): c is string => !!c);

const HELP = [
  "Open the layout file that holds your `<head>`, usually `resources/views/layouts/app.blade.php`.",
  "Find the `<link rel=\"stylesheet\">` lines. Pick your template's main file, for example `{{ asset('assets/css/styles.css') }}`.",
  "That file is in your `public` folder: `public/assets/css/styles.css`. It's usually the biggest CSS file, with \"Bootstrap\" written near the top.",
];

/** Upload help and drop zone before a template is loaded; a short summary after. */
export function TemplateBox() {
  const { theme, setTheme, setTemplate, tplCss, setStage } = useStudio();
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState(false);
  const info = isTemplate(theme) ? theme.kit.tpl! : null;

  const load = (css: string, file: string) => {
    try {
      const got = parseTemplate(css, file.split(/[\\/]/).pop() || "styles.css");
      setError("");
      setPaste("");
      setTemplate(got, css);
    } catch (e) {
      setError(e instanceof TemplateError ? e.message : "We couldn't read this file. Pick your template's main CSS file.");
    }
  };
  const loadFile = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.css$/i.test(f.name) && f.type !== "text/css") return setError(`${f.name} isn't a CSS file. Pick the .css file your layout links to.`);
    setBusy(true);
    try {
      load(await f.text(), f.name);
    } finally {
      setBusy(false);
    }
  };

  if (info) {
    const warns = info.notes.filter((n) => n.level === "warn").length;
    return (
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <b className="min-w-0 truncate text-sm font-semibold">{info.file}</b>
          <span className="text-xs text-muted-foreground">
            {fmtSize(info.bytes)}
            {info.version && ` · Bootstrap ${info.version}`}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          {templateChips(info).slice(0, 2).join(" · ")}
          {warns > 0 && <span className="text-amber-600 dark:text-amber-300"> · {warns} to check</span>}
        </p>
        {!tplCss && <p className="text-xs text-amber-600 dark:text-amber-300">The file isn&apos;t kept after a reload. Choose it again to see your template in the preview. Your settings are kept.</p>}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setStage("tpl")}>
            See details
          </Button>
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-within:ring-2 focus-within:ring-ring">
            {tplCss ? "Use another file" : "Choose the file again"}
            <input
              type="file"
              accept=".css,text/css"
              className="sr-only"
              aria-label={tplCss ? "Use another template file" : "Choose the template file again"}
              onChange={(e) => {
                void loadFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setTemplate(null, "");
              setTheme((t) => {
                const p = plainState(t);
                return { ...p, kit: { ...p.kit, base: "template" } };
              });
            }}
          >
            Remove
          </Button>
        </div>
        {error && <p className="text-xs text-red-600 dark:text-red-300">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-muted-foreground">
        <b className="text-sm font-semibold text-foreground">Which file do I upload?</b>
        <ol className="mt-1.5 list-decimal space-y-1 pl-4">
          {HELP.map((h) => (
            <li key={h}>
              <RichText text={h} />
            </li>
          ))}
        </ol>
        <p className="mt-2">
          Don&apos;t pick plugin files (like <code className="font-mono">dataTables.css</code> or <code className="font-mono">select2.css</code>) or icon files. Your file is read in your browser and isn&apos;t sent anywhere.
        </p>
      </div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void loadFile(e.dataTransfer.files[0]);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1 rounded-xl border-[1.5px] border-dashed px-3 py-4 text-center text-xs text-muted-foreground transition-colors focus-within:ring-2 focus-within:ring-ring",
          over ? "border-primary bg-accent" : "border-border bg-surface hover:border-primary/60",
        )}
      >
        <FileUp className="size-5 text-primary" aria-hidden="true" />
        <b className="text-[13px] font-semibold text-foreground">{busy ? "Reading…" : "Choose your template's CSS file"}</b>
        <span>or drop it here</span>
        <input
          type="file"
          accept=".css,text/css"
          className="sr-only"
          aria-label="Choose your template's CSS file"
          onChange={(e) => {
            void loadFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <details className="group text-xs">
        <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">Paste the CSS instead</summary>
        <div className="mt-2 flex flex-col gap-2">
          <Textarea aria-label="Template CSS" rows={5} spellCheck={false} placeholder="Paste the whole file here" value={paste} onChange={(e) => setPaste(e.target.value)} className="font-mono text-xs" />
          <Button size="sm" variant="secondary" disabled={!paste.trim()} onClick={() => load(paste, "styles.css")}>
            Use this CSS
          </Button>
        </div>
      </details>
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
