"use client";

import { ChevronRight, LayoutGrid, Menu, Search, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { openSiteSearch } from "@/components/site/SiteSearch";
import { GROUPS, UI_COMPONENTS } from "@/lib/ui-theme/components";
import { UTILITY_PAGES, utilityHref } from "@/lib/ui-theme/utility-pages";
import { UI_VERSION, versionName } from "@/lib/ui-theme/versions";
import { cn } from "@/lib/utils";
import { COMPONENT_ICONS } from "./component-icons";
import { useShownVersion } from "./useLibrary";

/** [label, href, id of the page (for aria-current), new in this version] */
const GETTING_STARTED: [string, string, string, boolean][] = [
  ["Add ui.css", "/components/install", "install", false],
  ["Using icons", "/components/icon", "", false],
  ["Using DataTables", "/components/datatables", "datatables", false],
  ["What's new", "/components/whats-new", "whats-new", true],
];
/** [label, href, id of the page (for aria-current), ui.css version it came with] */
const UTILITIES: [string, string, string, number][] = [
  ["Overview", "/components/utilities", "utilities", 2],
  ...UTILITY_PAGES.map((p): [string, string, string, number] => [p.title, utilityHref(p.slug), `utilities/${p.slug}`, p.since]),
];

const NewDot = () => <span className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" title={`New in ${versionName(UI_VERSION)}`} />;
const NeedsDot = () => <span className="ml-auto size-1.75 shrink-0 rounded-full bg-amber-400" title="Needs the updated ui.css" />;

/** Groups opened by hand, kept for the visit so moving between pages doesn't fold them away. */
const OPEN_KEY = "purpletab:components-sidebar-open";

interface Item {
  label: string;
  href: string;
  id: string;
  icon?: LucideIcon;
  mark?: React.ReactNode;
}
interface Group {
  key: string;
  label: string;
  items: Item[];
}

const itemCls = (on: boolean) =>
  cn(
    "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13.5px] transition-colors",
    on ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );

function NavGroup({ g, open, onToggle, current, onPick }: { g: Group; open: boolean; onToggle: (open: boolean) => void; current?: string; onPick?: () => void }) {
  return (
    <details open={open} onToggle={(e) => e.currentTarget.open !== open && onToggle(e.currentTarget.open)} className="group/nav">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground group-open/nav:text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-3.5 shrink-0 transition-transform group-open/nav:rotate-90" aria-hidden="true" />
        {g.label}
        <span className="ml-auto font-mono text-[11px] font-normal text-muted-foreground">{g.items.length}</span>
      </summary>
      <ul className="mb-2 ml-[15px] mt-0.5 flex flex-col gap-px border-l border-border pl-2.5">
        {g.items.map(({ label, href, id, icon: Icon, mark }) => {
          const on = !!id && id === current;
          return (
            <li key={href + label}>
              <Link href={href} onClick={onPick} aria-current={on ? "page" : undefined} className={itemCls(on)}>
                {Icon && <Icon className={cn("size-3.75 shrink-0", on ? "text-primary" : "text-muted-foreground/80")} aria-hidden="true" />}
                {label}
                {mark}
              </Link>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function NavList({ current, filter, onPick }: { current?: string; filter: string; onPick?: () => void }) {
  const f = filter.trim().toLowerCase();
  const version = useShownVersion();
  const mark = (since: number | undefined) => ((since ?? 1) > (version ?? UI_VERSION) ? <NeedsDot /> : since === UI_VERSION ? <NewDot /> : undefined);
  const groups: Group[] = [
    { key: "start", label: "Get started", items: GETTING_STARTED.map(([label, href, id, isNew]) => ({ label, href, id, mark: isNew ? <NewDot /> : undefined })) },
    ...GROUPS.map((g) => ({
      key: g.id,
      label: g.label,
      items: UI_COMPONENTS.filter((c) => c.group === g.id).map((c) => ({ label: c.name, href: `/components/${c.id}`, id: c.id, icon: COMPONENT_ICONS[c.id], mark: mark(c.since) })),
    })),
    { key: "utilities", label: "Utilities", items: UTILITIES.map(([label, href, id, since]) => ({ label, href, id, mark: mark(since) })) },
  ];
  // The group of the page you're on starts open; groups you open stay open for the visit.
  const home = groups.find((g) => g.items.some((i) => i.id && i.id === current))?.key;
  const [opened, setOpened] = useState<string[]>(home ? [home] : []);
  useEffect(() => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(OPEN_KEY) ?? "[]") as unknown;
      if (Array.isArray(kept)) setOpened((o) => [...new Set([...o, ...kept.filter((k): k is string => typeof k === "string")])]);
    } catch {
      /* storage blocked: only the current group is open */
    }
  }, []);
  const toggle = (key: string, open: boolean) => {
    setOpened((o) => {
      const next = open ? [...new Set([...o, key])] : o.filter((k) => k !== key);
      try {
        sessionStorage.setItem(OPEN_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: kept for this page */
      }
      return next;
    });
  };
  // Filtering opens every group with a match and leaves out the rest. "utilities" finds the whole group.
  const shown = groups
    .map((g) => ({ ...g, items: !f || g.label.toLowerCase().includes(f) ? g.items : g.items.filter((i) => i.label.toLowerCase().includes(f) || i.id.includes(f)) }))
    .filter((g) => g.items.length);
  const total = UI_COMPONENTS.length;
  const render = (g: Group) => <NavGroup key={g.key} g={g} open={!!f || opened.includes(g.key)} onToggle={(open) => !f && toggle(g.key, open)} current={current} onPick={onPick} />;
  return (
    <div className="flex flex-col gap-0.5">
      {shown.filter((g) => g.key === "start").map(render)}
      {!f && (
        <Link href="/components" onClick={onPick} aria-current={current === "index" ? "page" : undefined} className={cn(itemCls(current === "index"), "text-sm font-medium")}>
          <LayoutGrid className={cn("size-4 shrink-0", current === "index" ? "text-primary" : "")} aria-hidden="true" />
          All components
          <span className="ml-auto font-mono text-[11px] font-normal text-muted-foreground">{total}</span>
        </Link>
      )}
      <hr className="mx-1 my-2 border-border" />
      {shown.filter((g) => g.key !== "start" && g.key !== "utilities").map(render)}
      {shown.some((g) => g.key === "utilities") && <hr className="mx-1 my-2 border-border" />}
      {shown.filter((g) => g.key === "utilities").map(render)}
      {f && !shown.length && <p className="px-2 py-1.5 text-sm text-muted-foreground">Nothing matches “{filter.trim()}”.</p>}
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
        placeholder="Filter components"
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
export function Toc({ items, top }: { items: ([string, string] | [string, string, "sub"])[]; top?: React.ReactNode }) {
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
            {items.map(([id, label, sub]) => (
              <li key={id}>
                <a href={`#${id}`} className={cn("block py-0.5 text-[13px] transition-colors", sub && "pl-3", active === id ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground")}>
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
