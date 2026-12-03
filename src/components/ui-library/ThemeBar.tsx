"use client";

import { Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { SelectMenu } from "@/components/ui/select-menu";
import { DEFAULT_THEME } from "@/lib/ui-theme/library";
import type { UiSettings } from "@/lib/ui-theme/settings";
import { cn } from "@/lib/utils";
import type { Library } from "./useLibrary";

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex gap-0.5 rounded-lg border border-border bg-card p-0.5">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn("h-7 rounded-md px-2.5 text-xs font-medium transition", value === v ? "bg-muted text-foreground shadow-[0_0_0_1px_var(--border)]" : "text-muted-foreground hover:text-foreground")}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/**
 * Which look the examples show: the default look, or your ui.css. The file is kept for this tab
 * only (themes are saved in Theme Builder). `onOpened` gets the file's settings after it opens.
 */
export function ThemeChoice({ lib, className, onOpened }: { lib: Library; className?: string; onOpened?: (s: UiSettings) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const pickFile = () => {
    setProblem("");
    fileRef.current?.click();
  };
  return (
    <>
      {lib.file ? (
        <SelectMenu
          label="Theme for the examples"
          size="sm"
          className={cn("w-56 max-w-full bg-card", className)}
          value={lib.theme.id}
          onChange={(id) => {
            setProblem("");
            lib.setTheme(id);
          }}
          items={[
            { value: "default", label: "Default look", dot: DEFAULT_THEME.settings.colors.primary },
            { value: "file", label: lib.file.label, dot: lib.file.settings.colors.primary, meta: "Your ui.css · this tab" },
          ]}
          actions={[
            { label: "Open another ui.css…", icon: <Upload aria-hidden="true" />, onSelect: pickFile },
            { label: `Stop using ${lib.file.label}`, icon: <X aria-hidden="true" />, onSelect: lib.clearFile },
          ]}
        />
      ) : (
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-card px-2.5 text-xs font-medium">
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: DEFAULT_THEME.settings.colors.primary }} />
            Default look
          </span>
          <button
            type="button"
            onClick={pickFile}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-border px-2.5 text-xs font-medium text-muted-foreground transition hover:border-primary/60 hover:text-foreground"
          >
            <Upload className="size-3.5" aria-hidden="true" /> Use my ui.css…
          </button>
        </span>
      )}
      <input
        ref={fileRef}
        type="file"
        accept=".css,text/css"
        hidden
        aria-label="Open a ui.css file"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const r = await lib.openFile(file);
          if ("problem" in r) setProblem(r.problem);
          else onOpened?.(r.settings);
        }}
      />
      {problem && (
        <p role="alert" className="w-full text-xs text-destructive">
          {problem}
        </p>
      )}
    </>
  );
}

/** "Show in [Default look | your ui.css] · Light/Dark · HTML/Blade": every example on the page follows it. */
export function ThemeBar({ lib, sticky = true }: { lib: Library; sticky?: boolean }) {
  return (
    <div
      role="group"
      aria-label="How the examples look and which code they show"
      className={cn("z-30 -mx-1 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-background/90 px-1 py-2.5 backdrop-blur", sticky && "sticky top-0")}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
        <span className="shrink-0 text-muted-foreground" aria-hidden="true">
          Show in
        </span>
        <ThemeChoice lib={lib} />
      </div>
      <Seg label="Light or dark examples" value={lib.mode} options={[["light", "Light"], ["dark", "Dark"]]} onChange={lib.setMode} />
      <div className="ml-auto flex flex-wrap gap-2">
        <Seg label="Framework" value={lib.fw} options={[["bootstrap", "Bootstrap"], ["tailwind", "Tailwind"]]} onChange={lib.setFw} />
        <Seg label="Code to show" value={lib.lang} options={[["html", "HTML"], ["blade", "Blade"]]} onChange={lib.setLang} />
      </div>
    </div>
  );
}
