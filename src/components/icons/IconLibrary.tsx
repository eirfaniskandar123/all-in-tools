"use client";

import { Download, Image as ImageIcon, Search, WandSparkles, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Seg } from "@/components/theme-builder/controls";
import { CopyButton, highlight } from "@/components/ui-library/Code";
import { LazyFrame } from "@/components/ui-library/LazyFrame";
import type { Library } from "@/components/ui-library/useLibrary";
import { downloadBlob } from "@/lib/image/process";
import { SIZES, STROKES, bladeIconFile, buttonCode, iconCode, searchIcons, svgFile, type Icon, type IconColor, type IconFormat, type IconStyle } from "@/lib/icons/library";
import { makerSvg, svgToPng, DEFAULT_MAKER } from "@/lib/icons/maker";
import { ICON_LIBRARY } from "@/lib/icons/meta";
import { ICON_COMPONENT_SOURCE } from "@/lib/ui-theme/components/icon-source";
import { formatHtml } from "@/lib/ui-theme/format-html";
import { cn } from "@/lib/utils";
import { IconSvg } from "./shared";

const PAGE = 240;
const FORMATS: [IconFormat, string][] = [
  ["html", "HTML"],
  ["blade", "Blade"],
  ["tailwind", "Tailwind"],
  ["svg", "SVG file"],
];
const COLOR_CLASS: Record<IconColor, string> = {
  text: "text-foreground",
  primary: "text-primary",
  muted: "text-muted-foreground",
};

export interface LibraryPrefs extends IconStyle {
  format: IconFormat;
}

/** Wide screens show the icon's details beside the grid; phones open them in a sheet. */
const WIDE = "(min-width: 1024px)";
function useWide() {
  return useSyncExternalStore(
    (on) => {
      const mq = window.matchMedia(WIDE);
      mq.addEventListener("change", on);
      return () => mq.removeEventListener("change", on);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

function Code({ code }: { code: string }) {
  return (
    <pre className="max-h-72 overflow-auto whitespace-pre-wrap wrap-anywhere bg-surface px-3 py-2.5 font-mono text-[12px] leading-relaxed text-zinc-300">
      <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
    </pre>
  );
}

export function IconLibrary({
  icons,
  prefs,
  setPrefs,
  selected,
  select,
  lib,
  openInMaker,
  seed,
}: {
  icons: Icon[];
  prefs: LibraryPrefs;
  setPrefs: (p: Partial<LibraryPrefs>) => void;
  selected: Icon;
  select: (name: string) => void;
  lib: Library;
  openInMaker: (name: string) => void;
  seed?: { q: string } | null;
}) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (seed) setQuery(seed.q);
  }, [seed]);
  const [category, setCategory] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [sheet, setSheet] = useState(false);
  const wide = useWide();
  const opener = useRef<HTMLElement | null>(null);
  const closeSheet = () => {
    setSheet(false);
    opener.current?.focus();
  };
  const q = useDeferredValue(query);
  const found = useMemo(() => searchIcons(icons, q, category), [icons, q, category]);
  const shown = found.slice(0, limit);
  const searchRef = useRef<HTMLInputElement>(null);
  // The search bar's height (it wraps on narrower screens), so the details panel sits just below it.
  const barRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(120);
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBarHeight(Math.ceil(el.getBoundingClientRect().height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const closeRef = useRef<HTMLButtonElement>(null);

  // "/" jumps to the search box; Escape closes the sheet on phones.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement as HTMLElement | null)?.tagName ?? "")) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && document.querySelector('[role="dialog"][aria-modal="true"]')) closeSheet();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!sheet) return;
    closeRef.current?.focus();
    // The page behind the sheet stays still.
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = was;
    };
  }, [sheet]);
  useEffect(() => {
    if (wide) setSheet(false);
  }, [wide]);

  const pick = (name: string, from: HTMLElement) => {
    select(name);
    opener.current = from;
    if (!wide) setSheet(true);
  };

  const style: IconStyle = {
    size: prefs.size,
    stroke: prefs.stroke,
    color: prefs.color,
  };
  const code = prefs.format === "blade" ? iconCode(selected, prefs.format, style) : formatHtml(iconCode(selected, prefs.format, style));
  const btnFormat = prefs.format === "svg" ? "html" : prefs.format;
  const btnCode = btnFormat === "blade" ? buttonCode(selected, btnFormat, prefs.stroke) : formatHtml(buttonCode(selected, btnFormat, prefs.stroke));
  const pngColor = {
    text: "#18181b",
    primary: lib.theme.settings.colors.primary,
    muted: "#71717a",
  }[prefs.color];
  const savePng = async () => {
    const svg = makerSvg(
      {
        ...DEFAULT_MAKER,
        icon: selected.name,
        shape: "none",
        scale: 100,
        fg: pngColor,
        stroke: prefs.stroke,
      },
      selected.inner,
      256,
      { forFile: true },
    );
    downloadBlob(await svgToPng(svg, 256), `${selected.name}.png`);
  };
  const demoIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${prefs.stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${selected.inner}</svg>`;
  const demo = `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:14px">
<button type="button" class="ui-btn">${demoIcon}Add to cart</button>
<button type="button" class="ui-btn ui-btn-outline">Checkout${demoIcon}</button>
<button type="button" class="ui-btn ui-btn-icon" aria-label="Open cart" title="Open cart">${demoIcon}</button>
</div>`;

  const panel = (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-3">
        <h2 className="min-w-0 truncate font-mono text-[15px] font-semibold">{selected.name}</h2>
        <div className="flex items-center gap-1.5">
          <CopyButton text={selected.name} label={`Copy the name ${selected.name}`} />
          <button
            ref={closeRef}
            type="button"
            onClick={closeSheet}
            aria-label="Close"
            className={cn("grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground", wide && "hidden")}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border p-3.5">
        <div className="grid grid-cols-2 gap-2">
          <div className="relative grid aspect-4/3 place-items-center rounded-xl bg-white text-zinc-900">
            <IconSvg icon={selected} size={56} stroke={prefs.stroke} />
            <small className="absolute bottom-1.5 left-2 font-mono text-[10.5px] text-zinc-400">light</small>
          </div>
          <div className="relative grid aspect-4/3 place-items-center rounded-xl bg-[#0f0e14] text-zinc-100 ring-1 ring-border ring-inset">
            <IconSvg icon={selected} size={56} stroke={prefs.stroke} />
            <small className="absolute bottom-1.5 left-2 font-mono text-[10.5px] text-zinc-400">dark</small>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-3.5">
          {[16, 20, 24, 32, 48].map((s) => (
            <div key={s} className="flex flex-col items-center gap-1">
              <IconSvg icon={selected} size={s} stroke={prefs.stroke} />
              <small className="font-mono text-[10.5px] text-muted-foreground">{s}</small>
            </div>
          ))}
        </div>
        {selected.aliases.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Also called <span className="font-mono text-foreground">{selected.aliases.join(", ")}</span>. Some component examples use an older name; save the icon file under that name for them.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2.5 border-b border-border p-3.5">
        <h3 className="flex items-baseline justify-between gap-2 text-[13px] font-semibold">
          Copy
          <small className="font-normal text-muted-foreground">
            {prefs.size}px · line {prefs.stroke}
          </small>
        </h3>
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-1.5 py-1">
            <div role="group" aria-label="Code for" className="flex gap-0.5">
              {FORMATS.map(([f, label]) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={prefs.format === f}
                  onClick={() => setPrefs({ format: f })}
                  className={cn("h-7 rounded-md px-2 text-xs font-medium whitespace-nowrap", prefs.format === f ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {label}
                </button>
              ))}
            </div>
            <CopyButton text={code} label={`Copy ${selected.name} as ${FORMATS.find(([f]) => f === prefs.format)![1]}`} />
          </div>
          <Code code={code} />
        </div>
        {prefs.format === "blade" && (
          <>
            <div className="overflow-hidden rounded-xl border border-border">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 py-1">
                <span className="min-w-0 truncate font-mono text-[11.5px] text-muted-foreground">resources/views/icons/{selected.name}.blade.php</span>
                <CopyButton text={bladeIconFile(selected)} label={`Copy the icon file ${selected.name}.blade.php`} />
              </div>
              <Code code={bladeIconFile(selected)} />
            </div>
            <p className="text-xs text-muted-foreground">Save this file once. Every icon you use is one small file like it.</p>
            <details className="rounded-lg border border-border bg-surface text-[12.5px]">
              <summary className="cursor-pointer px-3 py-2 text-muted-foreground">
                <b className="font-medium text-foreground">First time?</b> Save the icon component once
              </summary>
              <div className="border-t border-border">
                <div className="flex items-center justify-between gap-2 px-3 py-1">
                  <span className="min-w-0 truncate font-mono text-[11.5px] text-muted-foreground">resources/views/components/pt/icon.blade.php</span>
                  <CopyButton text={ICON_COMPONENT_SOURCE} label="Copy the icon component" />
                </div>
                <Code code={ICON_COMPONENT_SOURCE} />
              </div>
            </details>
          </>
        )}
        <p className="text-xs text-muted-foreground">
          {prefs.format === "blade" ? (
            <>
              Hidden from screen readers by default. If the icon is the only thing that says what it means, add <code className="font-mono text-foreground">label=&quot;…&quot;</code>.
            </>
          ) : prefs.format === "svg" ? (
            <>An SVG file to save. It uses the text colour where it&apos;s shown (black when opened on its own).</>
          ) : (
            <>
              Decorative icons keep <code className="font-mono text-foreground">aria-hidden=&quot;true&quot;</code>. If the icon stands alone, give its button an{" "}
              <code className="font-mono text-foreground">aria-label</code>.{prefs.format === "html" && " Needs ui.css."}
              {prefs.format === "tailwind" && " The colours need the Tailwind ui.css."}
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-2.5 border-b border-border p-3.5">
        <h3 className="flex items-baseline justify-between gap-2 text-[13px] font-semibold">
          In a button <small className="font-normal text-muted-foreground">{lib.theme.label}</small>
        </h3>
        <div className="overflow-hidden rounded-xl border border-border">
          <LazyFrame title={`${selected.name} in buttons`} html={demo} theme={{ css: lib.css, mode: "light", font: lib.font }} minHeight={66} />
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 py-1">
            <span className="text-[11.5px] text-muted-foreground">{btnFormat === "blade" ? "Blade" : btnFormat === "tailwind" ? "Tailwind" : "HTML"}</span>
            <CopyButton text={btnCode} label={`Copy the buttons with ${selected.name}`} />
          </div>
          <Code code={btnCode} />
        </div>
        <p className="text-xs text-muted-foreground">
          A button with only an icon needs a <code className="font-mono text-foreground">label</code>. Screen readers read it out, and it shows as a tooltip.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 p-3.5">
        <button
          type="button"
          onClick={() => downloadBlob(new Blob([svgFile(selected, style)], { type: "image/svg+xml" }), `${selected.name}.svg`)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[13px] font-medium hover:border-primary/60"
        >
          <Download className="size-4" aria-hidden="true" /> SVG
        </button>
        <button type="button" onClick={savePng} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[13px] font-medium hover:border-primary/60">
          <ImageIcon className="size-4" aria-hidden="true" /> PNG
        </button>
        <button
          type="button"
          onClick={() => openInMaker(selected.name)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-[13px] font-semibold text-primary-foreground hover:opacity-90"
        >
          <WandSparkles className="size-4" aria-hidden="true" /> Open in Icon maker
        </button>
      </div>
    </>
  );

  return (
    <section aria-label="Icon library" className="flex flex-col">
      {/* Pinned to the very top (the site header scrolls away), with a solid background so icons don't show through. */}
      <div ref={barRef} className="sticky top-0 z-20 -mx-1 flex flex-col gap-2.5 border-b border-border bg-background px-1 py-2.5 max-sm:static">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="relative min-w-0 flex-[1_1_280px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE);
              }}
              placeholder="Search icons, for example cart, delete or upload"
              aria-label="Search icons"
              autoComplete="off"
              className="h-10 w-full rounded-lg border border-border bg-card pr-10 pl-9 text-[14.5px] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-border bg-muted px-1.5 font-mono text-[11px] text-muted-foreground max-sm:hidden">
              /
            </kbd>
          </label>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            Size <Seg label="Icon size" value={prefs.size} options={SIZES.map((s) => [s, String(s)])} onChange={(size) => setPrefs({ size })} />
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            Line <Seg label="Line thickness" value={prefs.stroke} options={STROKES.map((s) => [s, String(s)])} onChange={(stroke) => setPrefs({ stroke })} />
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            Colour{" "}
            <Seg
              label="Icon colour"
              value={prefs.color}
              options={[
                ["text", "Text"],
                ["primary", "Brand"],
                ["muted", "Muted"],
              ]}
              onChange={(color) => setPrefs({ color })}
            />
          </span>
        </div>
        <div role="group" aria-label="Categories" className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
          {[null, ...ICON_LIBRARY.categories].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c);
                setLimit(PAGE);
              }}
              className={cn(
                "h-7.5 shrink-0 rounded-full border px-3 text-[13px] transition",
                category === c ? "border-foreground bg-foreground font-medium text-background" : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {c ?? "All"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-6 pt-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <p className="mb-2.5 text-[13px] text-muted-foreground tabular-nums" aria-live="polite">
            {found.length === icons.length ? `${icons.length.toLocaleString()} icons` : `${found.length.toLocaleString()} of ${icons.length.toLocaleString()} icons`}
          </p>
          {found.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-muted-foreground">
              <b className="text-foreground">No icons match “{query}”.</b>
              <br />
              Try a simpler word, like{" "}
              {["user", "arrow", "file"].map((w, i) => (
                <span key={w}>
                  {i > 0 && ", "}
                  <button type="button" className="text-primary underline underline-offset-2" onClick={() => setQuery(w)}>
                    {w}
                  </button>
                </span>
              ))}
              {category && (
                <>
                  , or{" "}
                  <button type="button" className="text-primary underline underline-offset-2" onClick={() => setCategory(null)}>
                    search all categories
                  </button>
                </>
              )}
              .
            </div>
          ) : (
            <ul className={cn("grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-1.5 max-sm:grid-cols-[repeat(auto-fill,minmax(80px,1fr))]", COLOR_CLASS[prefs.color])}>
              {shown.map((icon) => (
                <li key={icon.name} className="[contain-intrinsic-size:96px_92px] [content-visibility:auto]">
                  <button
                    type="button"
                    aria-pressed={icon.name === selected.name}
                    title={icon.name}
                    onClick={(e) => pick(icon.name, e.currentTarget)}
                    className="group flex aspect-[1/0.92] w-full flex-col items-center justify-center gap-2 rounded-xl border border-transparent bg-card px-1.5 py-2 hover:border-border hover:bg-muted aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:shadow-[0_0_0_1px_var(--primary)]"
                  >
                    <IconSvg icon={icon} size={prefs.size} stroke={prefs.stroke} className="transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none" />
                    <span className="max-w-full truncate text-[11px] text-muted-foreground">{icon.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {found.length > limit && (
            <div className="mt-4 flex justify-center">
              <button type="button" onClick={() => setLimit((l) => l + 480)} className="h-9 rounded-lg border border-border bg-card px-4 text-sm font-medium hover:border-primary/60">
                Show more ({(found.length - limit).toLocaleString()} left)
              </button>
            </div>
          )}
        </div>

        {wide ? (
          <aside
            aria-label={`Icon: ${selected.name}`}
            style={{ top: barHeight + 16, maxHeight: `calc(100vh - ${barHeight + 32}px)` }}
            className="sticky min-w-0 overflow-y-auto rounded-2xl border border-border bg-card"
          >
            {panel}
          </aside>
        ) : (
          sheet &&
          createPortal(
            // On body: the page's entrance animation leaves a transform that would pin "fixed" to the page instead of the screen.
            <>
              <div className="fixed inset-0 z-[60] bg-black/55 motion-safe:animate-[fade-in-kf_.2s_ease-out]" onClick={closeSheet} aria-hidden="true" />
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`Icon: ${selected.name}`}
                className="fixed inset-x-0 bottom-0 z-[61] max-h-[85vh] overflow-y-auto overscroll-contain rounded-t-2xl border border-b-0 border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-30px_60px_-10px_rgb(0_0_0/.8)] motion-safe:animate-[enter-up_.3s_cubic-bezier(.2,.8,.2,1)]"
              >
                {panel}
              </div>
            </>,
            document.body,
          )
        )}
      </div>
    </section>
  );
}
