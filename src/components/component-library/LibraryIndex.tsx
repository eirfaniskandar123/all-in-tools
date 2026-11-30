"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, COMPONENTS } from "@/lib/theme-studio/kit/components";
import { LazyFrame } from "./ExampleCard";
import { ThemeBar, useLibraryTheme } from "./LibraryTheme";

/** /components: every component as a live preview card, grouped, with search. */
export function LibraryIndex() {
  const lib = useLibraryTheme();
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = COMPONENTS.filter((c) => !query || `${c.name} ${c.tag} ${c.desc}`.toLowerCase().includes(query));
  return (
    <div className="flex flex-col gap-6">
      <ThemeBar lib={lib} />
      <label className="relative block max-w-md">
        <span className="sr-only">Search components</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Search ${COMPONENTS.length} components`}
          className="h-11 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      {!shown.length && <p className="text-sm text-muted-foreground">No component matches “{q}”.</p>}
      {CATEGORIES.map((cat) => {
        const items = shown.filter((c) => c.category === cat.id);
        if (!items.length) return null;
        return (
          <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="flex flex-col gap-3">
            <h2 id={`cat-${cat.id}`} className="text-lg font-semibold">
              {cat.label} <span className="text-sm font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
              {items.map((c) => {
                const e = c.examples(lib.colors)[0];
                return (
                  <li key={c.id}>
                    <Link
                      href={`/components/${c.id}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-[border-color,box-shadow,transform] duration-200 ease-smooth hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_12px_32px_-16px_var(--glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0"
                    >
                      {/* The preview is a picture of the component: clicks go to its page. */}
                      <div className="pointer-events-none relative h-44 overflow-hidden border-b border-border bg-white" aria-hidden="true">
                        <LazyFrame title={`${c.name} preview`} html={e.html} theme={lib.preview} minHeight={176} />
                      </div>
                      <div className="flex flex-1 flex-col gap-1 p-4">
                        <span className="font-semibold group-hover:text-primary">{c.name}</span>
                        <code className="font-mono text-xs text-muted-foreground">&lt;{c.tag}&gt;</code>
                        <span className="line-clamp-2 text-sm text-muted-foreground">{c.desc}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
