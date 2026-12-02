"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { GROUPS, UI_COMPONENTS } from "@/lib/ui-theme/components";
import { cn } from "@/lib/utils";

const GETTING_STARTED: [string, string][] = [
  ["Introduction", "/components"],
  ["Add ui.css", "/components#setup"],
  ["Using icons", "/components/icon"],
];

function NavList({ current, filter, onPick }: { current?: string; filter: string; onPick?: () => void }) {
  const f = filter.trim().toLowerCase();
  return (
    <div className="flex flex-col gap-5">
      {!f && (
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">Getting started</p>
          <ul className="flex flex-col border-l border-border">
            {GETTING_STARTED.map(([label, href]) => (
              <li key={label}>
                <Link href={href} onClick={onPick} className="-ml-px block border-l border-transparent py-1 pl-3.5 text-sm text-muted-foreground hover:border-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {GROUPS.map((g) => {
        const all = UI_COMPONENTS.filter((c) => c.group === g.id);
        const list = all.filter((c) => !f || c.name.toLowerCase().includes(f) || c.id.includes(f));
        if (!list.length) return null;
        return (
          <div key={g.id}>
            <p className="mb-1.5 flex items-baseline gap-1.5 text-[13px] font-semibold">
              {g.label}
              <span className="font-mono text-[11px] font-normal text-muted-foreground">{all.length}</span>
            </p>
            <ul className="flex flex-col border-l border-border">
              {list.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/components/${c.id}`}
                    onClick={onPick}
                    aria-current={c.id === current ? "page" : undefined}
                    className={cn(
                      "-ml-px block border-l py-1 pl-3.5 text-sm transition-colors",
                      c.id === current ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground",
                    )}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** The grouped component list: a sticky column on wide screens, a drawer on phones. */
export function Sidebar({ current }: { current?: string }) {
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const filterBox = (
    <label className="relative block">
      <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter"
        aria-label="Filter components"
        className="h-9 w-full rounded-lg border border-border bg-card pl-8 pr-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </label>
  );
  return (
    <>
      <nav aria-label="Components" className="sticky top-0 hidden max-h-dvh flex-col gap-4 overflow-y-auto pb-10 pt-6 lg:flex">
        {filterBox}
        <NavList current={current} filter={filter} />
      </nav>
      <div className="lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-sm font-medium text-foreground" aria-expanded={open}>
          <Menu className="size-4" aria-hidden="true" /> All components
        </button>
        {open && (
          <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-hidden="true" />
            <div role="dialog" aria-modal="true" aria-label="Components" className="absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col gap-4 overflow-y-auto border-r border-border bg-card p-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Components</span>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-md p-1 text-muted-foreground hover:text-foreground">
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              {filterBox}
              <NavList current={current} filter={filter} onPick={() => setOpen(false)} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/** "On this page": the sections, with the one in view highlighted. */
export function Toc({ items }: { items: [string, string][] }) {
  const [active, setActive] = useState(items[0]?.[0]);
  useEffect(() => {
    const els = items.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-10% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label="On this page" className="sticky top-0 hidden max-h-dvh overflow-y-auto pb-10 pt-6 xl:block">
      <p className="mb-2 text-[13px] font-semibold">On this page</p>
      <ul className="flex flex-col gap-0.5">
        {items.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`} className={cn("block py-0.5 text-[13px] transition-colors", active === id ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground")}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Ctrl+K: search every component and every example on every page. */
export function SearchButton() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hl, setHl] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const items = useMemo(
    () => UI_COMPONENTS.flatMap((c) => [{ label: c.name, sub: GROUPS.find((g) => g.id === c.group)!.label, href: `/components/${c.id}` }, ...c.examples.map((e) => ({ label: `${c.name}: ${e.title}`, sub: "Example", href: `/components/${c.id}#${e.id}` }))]),
    [],
  );
  const f = q.trim().toLowerCase();
  const results = (f ? items.filter((i) => i.label.toLowerCase().includes(f)) : items.filter((i) => i.sub !== "Example")).slice(0, 12);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-9 w-full items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground hover:text-foreground sm:w-64">
        <Search className="size-4" aria-hidden="true" />
        Search components
        <kbd className="ml-auto hidden rounded border border-border bg-muted px-1.5 font-mono text-[11px] sm:inline">Ctrl K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh]" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Search components" className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-border px-3">
              <Search className="size-4 text-muted-foreground" aria-hidden="true" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setHl(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setOpen(false);
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setHl((h) => Math.min(results.length - 1, h + 1));
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setHl((h) => Math.max(0, h - 1));
                  }
                  if (e.key === "Enter" && results[hl]) go(results[hl].href);
                }}
                placeholder="Search components and examples"
                aria-label="Search components and examples"
                className="h-12 flex-1 bg-transparent text-base outline-none"
              />
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2">
              {results.map((r, i) => (
                <li key={r.href}>
                  <button type="button" onClick={() => go(r.href)} onMouseEnter={() => setHl(i)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm", i === hl && "bg-muted")}>
                    {r.label}
                    <span className="ml-auto text-xs text-muted-foreground">{r.sub}</span>
                  </button>
                </li>
              ))}
              {!results.length && <li className="px-3 py-6 text-center text-sm text-muted-foreground">Nothing matches “{q}”.</li>}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
