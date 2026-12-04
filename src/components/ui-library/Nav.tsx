"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { openSiteSearch } from "@/components/site/SiteSearch";
import { GROUPS, UI_COMPONENTS } from "@/lib/ui-theme/components";
import { UTILITY_PAGES, utilityHref } from "@/lib/ui-theme/utility-pages";
import { UI_VERSION } from "@/lib/ui-theme/versions";
import { cn } from "@/lib/utils";
import { useShownVersion } from "./useLibrary";

/** [label, href, id of the page (for aria-current), new in this version] */
const GETTING_STARTED: [string, string, string, boolean][] = [
  ["Introduction", "/components", "index", false],
  ["Add ui.css", "/components#setup", "", false],
  ["Using icons", "/components/icon", "", false],
  ["Using DataTables", "/components/datatables", "datatables", false],
  ["What's new", "/components/whats-new", "whats-new", true],
];
/** [label, href, id of the page (for aria-current), ui.css version it came with] */
const UTILITIES: [string, string, string, number][] = [
  ["Overview", "/components/utilities", "utilities", 2],
  ...UTILITY_PAGES.map((p): [string, string, string, number] => [p.title, utilityHref(p.slug), `utilities/${p.slug}`, p.since]),
];

const NewTag = () => <span className="rounded-full bg-primary/20 px-1.5 text-[10.5px] font-semibold leading-normal text-accent-foreground">New</span>;
const NeedsDot = () => <span className="size-1.75 shrink-0 rounded-full bg-amber-400" title="Needs the updated ui.css" />;

const itemCls = (on: boolean) =>
  cn(
    "-ml-px flex items-center gap-1.5 border-l py-1 pl-3.5 text-sm transition-colors",
    on ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground",
  );

function NavList({ current, filter, onPick }: { current?: string; filter: string; onPick?: () => void }) {
  const f = filter.trim().toLowerCase();
  const version = useShownVersion();
  // "utilities" (or "shadow", "md:") finds the whole group, otherwise the pages by name.
  const utilities = !f || "utilities".includes(f) || "screen sizes md: sm: lg: hover focus shadows corners".includes(f) ? UTILITIES : UTILITIES.filter(([label]) => label.toLowerCase().includes(f));
  return (
    <div className="flex flex-col gap-5">
      {!f && (
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">Getting started</p>
          <ul className="flex flex-col border-l border-border">
            {GETTING_STARTED.map(([label, href, id, isNew]) => (
              <li key={label}>
                <Link href={href} onClick={onPick} aria-current={id && id === current ? "page" : undefined} className={itemCls(!!id && id === current)}>
                  {label}
                  {isNew && <NewTag />}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {utilities.length > 0 && (
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">Utilities</p>
          <ul className="flex flex-col border-l border-border">
            {utilities.map(([label, href, id, since]) => (
              <li key={label}>
                <Link href={href} onClick={onPick} aria-current={id === current ? "page" : undefined} className={itemCls(id === current)}>
                  {label}
                  {since > (version ?? UI_VERSION) ? <NeedsDot /> : since === UI_VERSION && <NewTag />}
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
                  <Link href={`/components/${c.id}`} onClick={onPick} aria-current={c.id === current ? "page" : undefined} className={itemCls(c.id === current)}>
                    {c.name}
                    {(c.since ?? 1) > (version ?? UI_VERSION) ? <NeedsDot /> : c.since === UI_VERSION && <NewTag />}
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

/** Where the sidebar was scrolled to, kept for the visit so moving between pages doesn't lose your place. */
const SIDEBAR_SCROLL_KEY = "purpletab:components-sidebar-scroll";

/** Scroll a list so the current page's link is in view (a third of the way down), unless it already is. */
function revealCurrent(list: HTMLElement) {
  const link = list.querySelector<HTMLElement>('[aria-current="page"]');
  if (!link) return;
  const box = list.getBoundingClientRect();
  const at = link.getBoundingClientRect();
  if (at.top < box.top + 64 || at.bottom > box.bottom - 24) list.scrollTop += at.top - box.top - box.height / 3;
}

/** The grouped component list: a sticky column on wide screens, a drawer on phones. */
export function Sidebar({ current }: { current?: string }) {
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  // Each page draws its own sidebar: put it back where it was before the page shows, then make sure
  // the page you're on is in view.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    try {
      const y = Number(sessionStorage.getItem(SIDEBAR_SCROLL_KEY));
      if (y > 0) nav.scrollTop = y;
    } catch {
      /* storage blocked: start at the top */
    }
    revealCurrent(nav);
    const save = () => {
      try {
        sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(Math.round(nav.scrollTop)));
      } catch {
        /* storage blocked */
      }
    };
    save();
    nav.addEventListener("scroll", save, { passive: true });
    return () => nav.removeEventListener("scroll", save);
  }, [current]);
  // The phone drawer opens at the page you're on.
  useEffect(() => {
    if (open && drawerRef.current) revealCurrent(drawerRef.current);
  }, [open]);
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
      <nav ref={navRef} aria-label="Components" className="sticky top-0 -mx-1 hidden max-h-dvh flex-col gap-4 overflow-y-auto px-1 pb-10 pt-6 lg:flex">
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
            <div
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Components"
              className="absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col gap-4 overflow-y-auto border-r border-border bg-card p-4 pt-[max(1rem,env(safe-area-inset-top))]"
            >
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

/** "On this page": the sections, with the one in view highlighted. `top` goes above it (the What's new card). */
export function Toc({ items, top }: { items: [string, string][]; top?: React.ReactNode }) {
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
    <div className="sticky top-0 -mx-1 hidden max-h-dvh overflow-y-auto px-1 pb-10 pt-6 xl:block">
      {top}
      {items.length > 0 && (
        <nav aria-label="On this page">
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
      )}
    </div>
  );
}

/** Opens the site search (Ctrl+K), which covers every component and example as well as the tools. */
export function SearchButton() {
  return (
    <button
      type="button"
      onClick={openSiteSearch}
      className="inline-flex h-9 w-full items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground hover:text-foreground sm:w-64"
    >
      <Search className="size-4" aria-hidden="true" />
      Search components
      <kbd className="ml-auto hidden rounded border border-border bg-muted px-1.5 font-mono text-[11px] sm:inline">Ctrl K</kbd>
    </button>
  );
}
