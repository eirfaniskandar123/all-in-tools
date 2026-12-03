"use client";

import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { SelectMenu } from "@/components/ui/select-menu";
import { changedAgo } from "@/lib/time-ago";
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

/** The library's themes in a searchable dropdown; "Open my ui.css…" at the bottom when `openFile` is given. */
export function ThemePicker({ lib, label, className, size = "sm", value, onPick, openFile }: { lib: Library; label: string; className?: string; size?: "sm" | "md"; value?: string; onPick?: (id: string) => void; openFile?: () => void }) {
  const item = (t: Library["themes"][number]) => ({ value: t.id, label: t.label, dot: t.settings.colors.primary, tag: t.tag, meta: t.updatedAt ? changedAgo(t.updatedAt) : undefined });
  const starters = lib.themes.filter((t) => t.group === "starter");
  const yours = lib.themes.filter((t) => t.group === "yours");
  return (
    <SelectMenu
      label={label}
      size={size}
      search="Find a theme"
      emptyText="No theme with that name"
      className={className}
      value={value ?? lib.theme.id}
      onChange={(id) => {
        onPick?.(id);
        if (!value) lib.setTheme(id);
      }}
      groups={[
        { items: lib.themes.filter((t) => t.group === "default").map(item) },
        ...(starters.length ? [{ label: "Starter themes", items: starters.map(item) }] : []),
        ...(yours.length ? [{ label: "Your themes", items: yours.map(item) }] : []),
      ]}
      actions={openFile ? [{ label: "Open my ui.css…", icon: <Upload aria-hidden="true" />, onSelect: openFile }] : undefined}
    />
  );
}

/** "Show in [theme] · Light/Dark · Blade/HTML": every example on the page follows it. */
export function ThemeBar({ lib, sticky = true }: { lib: Library; sticky?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  return (
    <div
      role="group"
      aria-label="How the examples look and which code they show"
      className={cn("z-30 -mx-1 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-background/90 px-1 py-2.5 backdrop-blur", sticky && "sticky top-0")}
    >
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="shrink-0 text-muted-foreground" aria-hidden="true">
          Show in
        </span>
        <ThemePicker
          lib={lib}
          label="Theme for the examples"
          className="w-60 max-w-full bg-card"
          onPick={() => setProblem("")}
          openFile={() => {
            setProblem("");
            fileRef.current?.click();
          }}
        />
      </div>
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
