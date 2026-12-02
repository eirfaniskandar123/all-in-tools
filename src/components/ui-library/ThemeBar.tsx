"use client";

import { useRef, useState } from "react";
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

/** "Show in [theme] · Light/Dark · Blade/HTML": every example on the page follows it. */
export function ThemeBar({ lib, sticky = true }: { lib: Library; sticky?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const groups: [string, typeof lib.themes][] = [
    ["Starter themes", lib.themes.filter((t) => t.group === "starter")],
    ["Your themes", lib.themes.filter((t) => t.group === "yours")],
  ];
  return (
    <div
      role="group"
      aria-label="How the examples look and which code they show"
      className={cn("z-30 -mx-1 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-background/90 px-1 py-2.5 backdrop-blur", sticky && "sticky top-0")}
    >
      <label className="flex min-w-0 items-center gap-2 text-sm">
        <span className="shrink-0 text-muted-foreground">Show in</span>
        <span className="size-3.5 shrink-0 rounded-full ring-1 ring-border" style={{ background: lib.theme.settings.colors.primary }} aria-hidden="true" />
        <select
          value={lib.theme.id}
          aria-label="Theme for the examples"
          onChange={(e) => {
            setProblem("");
            if (e.target.value === "__file") fileRef.current?.click();
            else lib.setTheme(e.target.value);
          }}
          className="h-8 min-w-0 max-w-[15rem] rounded-md border border-border bg-card px-2 text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="default">Default look (no setup)</option>
          {groups.map(([label, list]) =>
            list.length ? (
              <optgroup key={label} label={label}>
                {list.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </optgroup>
            ) : null,
          )}
          <option value="__file">Open my ui.css…</option>
        </select>
      </label>
      <input
        ref={fileRef}
        type="file"
        accept=".css,text/css"
        hidden
        aria-label="Open a ui.css file"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) setProblem((await lib.openFile(f)) ?? "");
        }}
      />
      <Seg label="Light or dark examples" value={lib.mode} options={[["light", "Light"], ["dark", "Dark"]]} onChange={lib.setMode} />
      <div className="ml-auto flex flex-wrap gap-2">
        <Seg label="Framework" value={lib.fw} options={[["bootstrap", "Bootstrap"], ["tailwind", "Tailwind"]]} onChange={lib.setFw} />
        <Seg label="Code to show" value={lib.lang} options={[["blade", "Blade"], ["html", "HTML"]]} onChange={lib.setLang} />
      </div>
      {problem && (
        <p role="alert" className="w-full text-xs text-destructive">
          {problem}
        </p>
      )}
    </div>
  );
}
