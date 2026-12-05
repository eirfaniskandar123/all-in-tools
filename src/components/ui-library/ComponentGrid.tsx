"use client";

import { ArrowRight, SwatchBook } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { GROUPS, UI_COMPONENTS } from "@/lib/ui-theme/components";
import { DRAWINGS, SUMMARIES } from "@/lib/ui-theme/overview";
import { UI_VERSION } from "@/lib/ui-theme/versions";

/** Old links to the overview's setup sections (/components#setup, #editor) now go to Add ui.css. */
export function MovedSections() {
  useEffect(() => {
    if (location.hash === "#setup" || location.hash === "#editor") location.replace(`/components/install${location.hash}`);
  }, []);
  return null;
}

export function ThemeBuilderCard() {
  return (
    <Link
      href="/theme-builder"
      className="mt-7 flex max-w-160 items-center gap-4 rounded-2xl border border-primary/35 bg-linear-to-b from-primary/10 to-card p-4 transition hover:border-primary/70 sm:px-5"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
        <SwatchBook className="size-5.5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold">Theme Builder</span>
        <span className="block text-sm text-muted-foreground">Make ui.css with your own colours, font and corners. Every component here follows it.</span>
      </span>
      <ArrowRight className="ml-auto size-4.5 shrink-0 text-accent-foreground" aria-hidden="true" />
    </Link>
  );
}

/** Every component, by group: a line drawing, the name and one short line. */
export function ComponentGrid() {
  return (
    <>
      {GROUPS.map((g) => {
        const list = UI_COMPONENTS.filter((c) => c.group === g.id);
        if (!list.length) return null;
        return (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-20 pt-14">
            <h2 id={`${g.id}-h`} className="mb-5 flex items-baseline gap-2.5 text-[22px] font-semibold tracking-tight">
              {g.label}
              <span className="text-sm font-normal text-muted-foreground">{list.length}</span>
            </h2>
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {list.map((c) => (
                <li key={c.id}>
                  <Link href={`/components/${c.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-primary/50">
                    <span className="pt-draw grid h-37.5 place-items-center border-b border-border">
                      <svg viewBox="0 0 160 100" aria-hidden="true" className="w-[78%] max-w-50" dangerouslySetInnerHTML={{ __html: DRAWINGS[c.id] ?? "" }} />
                    </span>
                    <span className="flex flex-col gap-0.5 px-4 pb-4 pt-3.5">
                      <span className="flex items-center gap-2 font-medium">
                        {c.name}
                        {c.since === UI_VERSION && <span className="rounded-full bg-primary/20 px-1.5 text-[11px] font-semibold text-accent-foreground">New</span>}
                      </span>
                      <span className="text-sm leading-snug text-muted-foreground">{SUMMARIES[c.id]}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
