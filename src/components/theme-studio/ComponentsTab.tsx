"use client";

import { Check, Copy, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { CATEGORIES, componentsFor, type Example, type KitComponent } from "@/lib/theme-studio/kit/components";
import { themeCss } from "@/lib/theme-studio/kit/css";
import { isTemplate, kitTarget } from "@/lib/theme-studio/kit/model";
import { pageBlade } from "@/lib/theme-studio/kit/styleguide";
import { cn } from "@/lib/utils";
import { BootstrapFrame } from "./BootstrapFrame";
import { CodeBlock, useCopy } from "./CodeBlock";
import { usePreviewFont } from "./Stage";
import { useStudio } from "./studio";

type View = "preview" | "blade" | "html";

function ExampleCard({ c, e, i, html, css }: { c: KitComponent; e: Example; i: number; html: boolean; css: string }) {
  const { theme, mode, tplCss, fonts } = useStudio();
  const font = usePreviewFont(theme, fonts);
  const [view, setView] = useState<View>("preview");
  const { copied, copy } = useCopy();
  const views: { id: View; label: string }[] = html ? [{ id: "preview", label: "Preview" }, { id: "html", label: "HTML" }] : [{ id: "preview", label: "Preview" }, { id: "blade", label: "Blade" }, { id: "html", label: "HTML" }];
  const code = view === "html" || html ? e.html : e.blade;
  // The top bar runs edge to edge; everything else gets some room around it.
  const bleed = /^<nav class="navbar/.test(e.html);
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
          <Button variant="outline" size="sm" className="h-8" onClick={() => copy("c", code)} aria-label={`Copy ${html || view === "html" ? "HTML" : "Blade"} for ${e.title}`}>
            {copied ? <Check className="text-success" /> : <Copy />} {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>
      {view === "preview" ? (
        <BootstrapFrame
          key={`${c.id}-${i}`}
          title={`Preview of ${c.name}: ${e.title}`}
          body={bleed ? e.html : `<div class="p-4">${e.html}</div>`}
          themeCss={css}
          mode={mode}
          templateCss={isTemplate(theme) ? tplCss : undefined}
          templateComplete={theme.kit.tpl?.complete}
          font={font}
          fit
          minHeight={bleed ? 72 : 96}
        />
      ) : (
        <pre className="max-h-[420px] overflow-auto bg-surface p-4 font-mono text-[12.5px] leading-relaxed">
          <code>{code}</code>
        </pre>
      )}
    </article>
  );
}

export function ComponentsTab() {
  const { theme, mode, setMode, setPage } = useStudio();
  const target = kitTarget(theme);
  const list = useMemo(() => (target === "other" ? [] : componentsFor(target)), [target]);
  const [id, setId] = useState(list[0]?.id ?? "button");
  const [q, setQ] = useState("");
  const c = list.find((x) => x.id === id) ?? list[0];
  const colors = theme.kit.palette.map((p) => p.name);
  const css = useMemo(() => themeCss(theme, { preview: true }), [theme]);
  const shown = list.filter((x) => !q.trim() || `${x.name} ${x.tag} ${x.desc}`.toLowerCase().includes(q.trim().toLowerCase()));

  if (target === "other" || !c)
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">Components are for Bootstrap projects</h2>
        <p>The component library is made of Laravel Blade components and HTML snippets that use Bootstrap. For Tailwind, shadcn/ui, Flutter and the rest, get your theme code in Use in your project.</p>
        <Button size="sm" variant="outline" onClick={() => setPage("install")}>
          Open Use in your project
        </Button>
      </div>
    );

  const html = target === "html";
  const examples = c.examples(colors);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
      <nav aria-label="Components" className="flex h-fit flex-col gap-3 rounded-2xl border border-border bg-card p-3 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto">
        <label className="relative block">
          <span className="sr-only">Search components</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${list.length} components`}
            className="h-9 w-full rounded-md border border-border bg-surface pl-8 pr-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        {/* Phones: one dropdown instead of the long list. */}
        <select aria-label="Component" value={c.id} onChange={(e) => setId(e.target.value)} className="h-9 rounded-md border border-border bg-card px-2 text-sm lg:hidden">
          {CATEGORIES.map((cat) => {
            const items = shown.filter((x) => x.category === cat.id);
            return items.length ? (
              <optgroup key={cat.id} label={cat.label}>
                {items.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </optgroup>
            ) : null;
          })}
        </select>
        <div className="hidden flex-col gap-3 lg:flex">
          {CATEGORIES.map((cat) => {
            const items = shown.filter((x) => x.category === cat.id);
            if (!items.length) return null;
            return (
              <div key={cat.id}>
                <h2 className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{cat.label}</h2>
                <ul className="flex flex-col gap-0.5">
                  {items.map((x) => (
                    <li key={x.id}>
                      <button
                        type="button"
                        aria-current={x.id === c.id ? "true" : undefined}
                        onClick={() => setId(x.id)}
                        className={cn("flex w-full items-baseline justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors", x.id === c.id ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
                      >
                        {x.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {!shown.length && <p className="px-2 text-sm text-muted-foreground">No component matches.</p>}
        </div>
      </nav>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold">{c.name}</h2>
            <p className="font-mono text-xs text-muted-foreground">{html ? `snippets/${c.id}.html` : `<${c.tag}>`}</p>
            <p className="mt-2 max-w-prose text-sm text-muted-foreground">{html ? (c.htmlDesc ?? c.desc) : c.desc}</p>
          </div>
          <Segmented
            className="w-36"
            label="Preview mode"
            value={mode}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            onChange={setMode}
          />
        </div>

        {examples.map((e, i) => (
          <ExampleCard key={`${c.id}-${i}`} c={c} e={e} i={i} html={html} css={css} />
        ))}

        {!html && c.props.length > 0 && (
          <section aria-labelledby="props-heading">
            <h3 id="props-heading" className="mb-2 text-sm font-semibold">
              Options
            </h3>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[420px] text-left text-[13px]">
                <thead className="bg-muted/60 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Option</th>
                    <th className="px-3 py-2 font-medium">Default</th>
                    <th className="px-3 py-2 font-medium">What it does</th>
                  </tr>
                </thead>
                <tbody>
                  {c.props.map(([name, def, what]) => (
                    <tr key={name} className="border-t border-border align-top">
                      <td className="px-3 py-2 font-mono text-xs text-foreground">{name}</td>
                      <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{def}</td>
                      <td className="px-3 py-2">{what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {!html && c.usage && (
          <section>
            <h3 className="mb-2 text-sm font-semibold">In a real page</h3>
            <CodeBlock title="With data from your controller" code={c.usage} />
          </section>
        )}

        {!html && (
          <details className="group rounded-xl border border-border bg-card">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
              Component file <span className="font-mono text-xs font-normal text-muted-foreground">resources/views/components/ui/{c.id}.blade.php</span>
            </summary>
            <div className="border-t border-border p-3">
              <CodeBlock title={`resources/views/components/ui/${c.id}.blade.php`} code={c.layoutOnly ? pageBlade(c.id, target === "cdn" ? "cdn" : "vite") : c.source} maxHeight="420px" />
              <p className="mt-2 text-xs text-muted-foreground">It&apos;s in the kit already. You only need this to see how it works or to change it.</p>
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
