"use client";

import { Link2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { UiComponent, UiExample } from "@/lib/ui-theme/components";
import { UI_VERSION, versionName } from "@/lib/ui-theme/versions";
import { NEEDS_BOOTSTRAP_JS, exampleCode } from "@/lib/ui-theme/tailwind-native";
import { LazyFrame } from "./LazyFrame";
import { cn } from "@/lib/utils";
import { CopyButton, highlight } from "./Code";
import type { Library } from "./useLibrary";

/** One section of a component page: a heading, a sentence, and a live preview with its code. */
export function DocExample({ c, e, lib }: { c: UiComponent; e: UiExample; lib: Library }) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const code = useMemo(() => exampleCode(c.id, e, lib.fw, lib.lang), [c.id, e, lib.fw, lib.lang]);
  const lang = lib.lang === "blade" ? "Blade" : lib.fw === "tailwind" ? "Tailwind HTML" : "HTML";
  const bootstrapOnly = lib.fw === "tailwind" && lib.lang === "blade" && NEEDS_BOOTSTRAP_JS.includes(c.id);
  return (
    <section id={e.id} aria-labelledby={`${e.id}-h`} className="scroll-mt-20 pt-8">
      <h2 id={`${e.id}-h`} className="group flex items-center gap-2 text-xl font-semibold tracking-tight">
        {e.title}
        {e.since === UI_VERSION && <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-semibold tracking-normal text-accent-foreground">New in {versionName(UI_VERSION)}</span>}
        <a href={`#${e.id}`} aria-label={`Link to ${e.title}`} className="text-muted-foreground opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100">
          <Link2 className="size-4" aria-hidden="true" />
        </a>
      </h2>
      <p className="mb-3 mt-1 max-w-[68ch] text-muted-foreground [&_code]:rounded [&_code]:border [&_code]:border-border [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-foreground" dangerouslySetInnerHTML={{ __html: e.text }} />
      {e.since && lib.fileVersion !== null && lib.fileVersion < e.since && (
        <p className="mb-3 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-sm text-amber-100/90">Needs ui.css {versionName(e.since)} or later. Your file is {versionName(lib.fileVersion)}; the preview shows it with the updated file.</p>
      )}
      <article aria-label={`${c.name}: ${e.title}`} className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between gap-2 border-b border-border px-2 py-1.5">
          <div role="group" aria-label={`${e.title}: show`} className="flex gap-0.5">
            {(["preview", "code"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn("h-7 rounded-md px-2.5 text-xs font-medium transition", view === v ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {v === "preview" ? "Preview" : lang}
              </button>
            ))}
          </div>
          <CopyButton text={code} label={`Copy ${lang} for ${e.title}`} />
        </div>
        {view === "preview" ? (
          <LazyFrame title={`Preview of ${c.name}: ${e.title}`} html={e.preview ?? e.html} theme={{ css: lib.css, mode: lib.mode, font: lib.font }} minHeight={e.minHeight ?? 96} />
        ) : (
          <>
            {bootstrapOnly && (
              <p className="border-b border-border bg-accent/60 px-4 py-2 text-xs text-accent-foreground">
                This Blade component uses Bootstrap&apos;s JavaScript. In a Tailwind project, copy the HTML instead: it uses the browser&apos;s own <code className="font-mono">&lt;details&gt;</code> and{" "}
                <code className="font-mono">&lt;dialog&gt;</code>, with no JavaScript library.
              </p>
            )}
            <pre className="max-h-[440px] overflow-auto whitespace-pre-wrap wrap-anywhere bg-surface p-4 font-mono text-[12.5px] leading-relaxed text-zinc-300">
              <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
            </pre>
          </>
        )}
      </article>
    </section>
  );
}
