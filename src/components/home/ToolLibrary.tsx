"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CATEGORIES, TOOLS, type Category } from "@/tools/registry";
import { ToolCard } from "./ToolCard";

export function ToolLibrary() {
  const [cat, setCat] = useState<Category | "all">("all");
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TOOLS.filter((t) => (cat === "all" || t.category === cat) && (!s || `${t.name} ${t.short} ${t.slug}`.toLowerCase().includes(s))).sort(
      (a, b) => (a.status === b.status ? 0 : a.status === "live" ? -1 : 1),
    );
  }, [cat, q]);

  const tabs: { id: Category | "all"; label: string; count: number }[] = [
    { id: "all", label: "All", count: TOOLS.length },
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label, count: TOOLS.filter((t) => t.category === c.id).length })),
  ];

  return (
    <section id="tools" aria-labelledby="tools-heading" className="reveal mx-auto flex max-w-6xl scroll-mt-6 flex-col gap-6 px-4 pb-20 pt-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 id="tools-heading" className="text-3xl font-semibold tracking-tight">
            All tools
          </h2>
          <p className="text-muted-foreground">Simple, single-purpose tools. Image tools work on many files at once.</p>
        </div>
        <label className="flex h-11 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-card px-3 text-muted-foreground focus-within:outline-2 focus-within:outline-ring">
          <Search aria-hidden="true" className="size-4" />
          <input
            type="search"
            aria-label="Search tools"
            placeholder="Search tools, e.g. webp"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <div role="group" aria-label="Filter by category" className="flex max-w-full flex-wrap gap-1 self-start rounded-xl bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={cat === t.id}
            onClick={() => setCat(t.id)}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-200 ease-smooth active:scale-[0.97]",
              cat === t.id
                ? "bg-card text-foreground shadow-[0_0_0_1px_var(--border),0_4px_16px_-6px_var(--glow)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            <span className="font-mono text-xs text-muted-foreground">{t.count}</span>
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {shown.map((t, i) => (
            <li key={t.slug} className="motion-enter" style={stagger(i)}>
              <ToolCard tool={t} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
          No tool matches &ldquo;{q}&rdquo;. Try another word, like resize or webp.
        </p>
      )}
    </section>
  );
}
