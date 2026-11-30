"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { COMPONENTS, layoutBlade } from "@/lib/theme-studio/kit/components";
import { themeCss } from "@/lib/theme-studio/kit/css";
import { isTemplate, kitTarget } from "@/lib/theme-studio/kit/model";
import { cn } from "@/lib/utils";
import { BootstrapFrame } from "./BootstrapFrame";
import { CodeBlock } from "./CodeBlock";
import { usePreviewFont } from "./Stage";
import { useStudio } from "./studio";

export function ComponentsTab() {
  const { theme, mode, setMode, tplCss, fonts, setPage } = useStudio();
  const target = kitTarget(theme);
  const tpl = isTemplate(theme);
  const list = COMPONENTS.filter((c) => !(target === "template" && c.layoutOnly));
  const [id, setId] = useState(list[0].id);
  const c = list.find((x) => x.id === id) ?? list[0];
  const colors = theme.kit.palette.map((p) => p.name);
  const css = useMemo(() => themeCss(theme, { preview: true }), [theme]);
  const font = usePreviewFont(theme, fonts);

  if (target === "other")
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
  const snippet = c.html(colors);
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Components" className="h-fit rounded-2xl border border-border bg-card p-2 lg:sticky lg:top-20">
        <ul className="flex gap-1 overflow-x-auto lg:flex-col">
          {list.map((x) => (
            <li key={x.id} className="shrink-0">
              <button
                type="button"
                aria-current={x.id === c.id ? "true" : undefined}
                onClick={() => setId(x.id)}
                className={cn(
                  "flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors",
                  x.id === c.id ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <span className="text-sm font-medium">{x.name}</span>
                <span className="hidden font-mono text-[11px] opacity-70 lg:block">{html ? `snippets/${x.id}.html` : `<${x.tag}>`}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold">{c.name}</h2>
          <p className="text-sm text-muted-foreground">{html ? (c.htmlDesc ?? c.desc) : c.desc}</p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2.5">
            <p className="text-xs text-muted-foreground">
              The same page appears in your own app at <code className="font-mono text-foreground">{html ? "styleguide.html" : "/styleguide"}</code>.
            </p>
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
          <BootstrapFrame
            key={c.id}
            title={`Preview of ${c.name}`}
            body={c.layoutOnly ? snippet : `<div class="p-4">${snippet}</div>`}
            themeCss={css}
            mode={mode}
            templateCss={tpl ? tplCss : undefined}
            templateComplete={theme.kit.tpl?.complete}
            font={font}
            fit
            minHeight={140}
          />
        </div>

        {html ? (
          <CodeBlock title={`snippets/${c.id}.html`} code={snippet} />
        ) : (
          <>
            <CodeBlock title="Use it in a page" code={c.usage} />
            {c.props.length > 0 && (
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
            )}
            <CodeBlock
              title={`resources/views/components/ui/${c.id}.blade.php`}
              code={c.layoutOnly ? layoutBlade(target === "cdn" ? "cdn" : "vite") : c.source}
              maxHeight="420px"
            />
          </>
        )}
      </div>
    </div>
  );
}
