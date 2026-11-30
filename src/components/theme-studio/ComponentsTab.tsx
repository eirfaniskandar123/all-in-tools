"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { LazyFrame, type PreviewTheme } from "@/components/component-library/ExampleCard";
import { CATEGORIES, componentsFor } from "@/lib/theme-studio/kit/components";
import { themeCss } from "@/lib/theme-studio/kit/css";
import { isTemplate, kitTarget } from "@/lib/theme-studio/kit/model";
import { usePreviewFont } from "./Stage";
import { useStudio } from "./studio";

/**
 * Every component in the kit, shown in the theme being made. Simple on purpose: the code, options
 * and examples of each one are in the component library (/components).
 */
export function ComponentsTab() {
  const { theme, mode, setMode, tplCss, fonts, setPage } = useStudio();
  const target = kitTarget(theme);
  const list = useMemo(() => (target === "other" ? [] : componentsFor(target)), [target]);
  const colors = theme.kit.palette.map((p) => p.name);
  const css = useMemo(() => themeCss(theme, { preview: true }), [theme]);
  const font = usePreviewFont(theme, fonts);
  const preview: PreviewTheme = { css, mode, templateCss: isTemplate(theme) ? tplCss : undefined, templateComplete: theme.kit.tpl?.complete, font };

  if (target === "other")
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">Components are for Bootstrap projects</h2>
        <p>The components are Laravel Blade components and HTML snippets that use Bootstrap. For Tailwind, shadcn/ui, Flutter and the rest, get your theme code in Use in your project.</p>
        <Button size="sm" variant="outline" onClick={() => setPage("install")}>
          Open Use in your project
        </Button>
      </div>
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <p className="min-w-0 text-sm text-muted-foreground">
          All {list.length} components in your theme. They come with the kit. For code, options and more examples, see the{" "}
          <Link href="/components" target="_blank" rel="noopener" className="font-medium text-primary hover:underline">
            component library
          </Link>
          .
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
      {CATEGORIES.map((cat) => {
        const items = list.filter((c) => c.category === cat.id);
        if (!items.length) return null;
        return (
          <section key={cat.id} aria-labelledby={`ts-cat-${cat.id}`} className="flex flex-col gap-3">
            <h2 id={`ts-cat-${cat.id}`} className="text-base font-semibold">
              {cat.label}
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
              {items.map((c) => (
                <li key={c.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="max-h-72 overflow-hidden border-b border-border bg-white">
                    <LazyFrame title={`Preview of ${c.name}`} html={c.examples(colors)[0].html} theme={preview} minHeight={120} />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">{c.name}</h3>
                      <code className="font-mono text-xs text-muted-foreground">{target === "html" ? `snippets/${c.id}.html` : `<${c.tag}>`}</code>
                    </div>
                    <Link
                      href={`/components/${c.id}`}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${c.name}: code and options (opens in a new tab)`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-accent"
                    >
                      Code <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
