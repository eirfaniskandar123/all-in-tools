"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCopy } from "@/components/ui-library/Code";
import { ICON_DATA } from "@/lib/ui-theme/icon-data";

const NAMES = Object.keys(ICON_DATA).slice(0, 39);

/** A taste of the Icons page: click to copy an icon as SVG. */
export function IconStrip() {
  const [q, setQ] = useState("");
  const { copied, copy } = useCopy();
  const f = q.trim().toLowerCase();
  const shown = NAMES.filter((n) => !f || n.includes(f));
  const more = f ? `/icons#search=${encodeURIComponent(f)}` : "/icons";
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[17px] font-semibold">3 · Icons that match: click one to copy it</h3>
        <label className="relative min-w-0 flex-[0_1_18rem]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search icons"
            aria-label="Search icons"
            className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-sm focus-visible:border-primary focus-visible:outline-none"
          />
        </label>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
        {shown.map((n) => (
          <li key={n}>
            <button
              type="button"
              onClick={() =>
                copy(n, `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_DATA[n]}</svg>`)
              }
              aria-label={`Copy the ${n} icon as SVG`}
              className="flex w-full min-w-0 flex-col items-center gap-1.5 rounded-xl border border-border bg-surface px-1 pt-3 pb-2 text-[11px] text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
            >
              {/* Icon data comes from Lucide via the build, never from user input. */}
              <svg className="size-5.5 text-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICON_DATA[n] }} />
              <span className="max-w-full truncate">{copied === n ? "Copied" : n}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-muted-foreground">
        <span>
          Lucide icons (ISC licence) as inline SVG, so there&apos;s nothing to install. In Blade: <span className="font-mono">&lt;x-pt.button icon=&quot;plus&quot;&gt;</span>.
        </span>
        <Link href={more} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
          {f && !shown.length ? `Search all 2,100+ icons for “${q.trim()}”` : "All 2,100+ icons"} <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}
