"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BootstrapFrame, type PreviewFont } from "@/components/theme-studio/BootstrapFrame";
import { useCopy } from "@/components/theme-studio/CodeBlock";
import { Button } from "@/components/ui/button";
import type { Example, KitComponent } from "@/lib/theme-studio/kit/components";
import { cn } from "@/lib/utils";

export interface PreviewTheme {
  css: string;
  mode: "light" | "dark";
  templateCss?: string;
  templateComplete?: boolean;
  font?: PreviewFont | null;
}

/** The top bar runs edge to edge; everything else gets some room around it. */
export const previewBody = (html: string) => (/^<nav class="navbar/.test(html) ? html : `<div class="p-4">${html}</div>`);

/** A preview frame that only loads when it scrolls near the screen, so pages with many previews stay fast. */
export function LazyFrame({ title, html, theme, minHeight = 96 }: { title: string; html: string; theme: PreviewTheme; minHeight?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setShow(true), { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [show]);
  return (
    <div ref={ref} style={{ minHeight }}>
      {show && (
        <BootstrapFrame
          title={title}
          body={previewBody(html)}
          themeCss={theme.css}
          mode={theme.mode}
          templateCss={theme.templateCss}
          templateComplete={theme.templateComplete}
          font={theme.font}
          fit
          minHeight={minHeight}
        />
      )}
    </div>
  );
}

type View = "preview" | "blade" | "html";

/** One example: a live preview, with Blade and HTML code to look at and copy. */
export function ExampleCard({ c, e, theme, htmlOnly = false }: { c: KitComponent; e: Example; theme: PreviewTheme; htmlOnly?: boolean }) {
  const [view, setView] = useState<View>("preview");
  const { copied, copy } = useCopy();
  const views: { id: View; label: string }[] = htmlOnly
    ? [
        { id: "preview", label: "Preview" },
        { id: "html", label: "HTML" },
      ]
    : [
        { id: "preview", label: "Preview" },
        { id: "blade", label: "Blade" },
        { id: "html", label: "HTML" },
      ];
  const code = view === "html" || htmlOnly ? e.html : e.blade;
  return (
    <article aria-label={`${c.name}: ${e.title}`} className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{e.title}</h3>
          {e.note && <p className="text-xs text-muted-foreground">{e.note}</p>}
        </div>
        <div className="flex items-center gap-1.5">
          <div role="group" aria-label={`${e.title}: show`} className="flex gap-0.5 rounded-lg bg-muted p-0.5">
            {views.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={view === v.id}
                onClick={() => setView(v.id)}
                className={cn("h-7 rounded-md px-2.5 text-xs font-medium transition", view === v.id ? "bg-card text-foreground shadow-[0_0_0_1px_var(--border)]" : "text-muted-foreground hover:text-foreground")}
              >
                {v.label}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="h-8" onClick={() => copy("c", code)} aria-label={`Copy ${htmlOnly || view === "html" ? "HTML" : "Blade"} for ${e.title}`}>
            {copied ? <Check className="text-success" /> : <Copy />} {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>
      {view === "preview" ? (
        <LazyFrame title={`Preview of ${c.name}: ${e.title}`} html={e.html} theme={theme} minHeight={/^<nav class="navbar/.test(e.html) ? 72 : 96} />
      ) : (
        <pre className="max-h-[420px] overflow-auto bg-surface p-4 font-mono text-[12.5px] leading-relaxed">
          <code>{code}</code>
        </pre>
      )}
    </article>
  );
}
