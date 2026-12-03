"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Seg } from "@/components/theme-builder/controls";
import { CopyButton, highlight } from "@/components/ui-library/Code";
import { LazyFrame } from "@/components/ui-library/LazyFrame";
import { svg } from "@/lib/ui-theme/components/icons";
import { formatHtml } from "@/lib/ui-theme/format-html";
import { previewCss } from "@/lib/ui-theme/library";
import { DEFAULT_UI, LOOKS, withLook, type LookId } from "@/lib/ui-theme/settings";
import { toTailwind } from "@/lib/ui-theme/tailwind";
import { cn } from "@/lib/utils";

const BRANDS = ["#7c3aed", "#2563eb", "#0d9488", "#16a34a", "#d97706", "#e11d48", "#475569"];
type Fw = "blade" | "html" | "tailwind";

/** A small "your app" page, drawn with the real ui.css and the real components (Bootstrap is loaded too). */
const PREVIEW = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr));gap:16px">
  <div class="ui-card">
    <div class="ui-card-header"><h3 class="ui-card-title">Order #1042</h3><span class="ui-badge ui-badge-success ui-badge-dot">Paid</span></div>
    <p class="ui-card-text">Aisyah Rahman · RM 128.00 · 2 items</p>
    <div class="ui-card-footer">
      <button type="button" class="ui-btn">${svg("send")}Send receipt</button>
      <button type="button" class="ui-btn ui-btn-soft">Edit</button>
      <button type="button" class="ui-btn ui-btn-ghost ui-btn-icon" aria-label="More" title="More">${svg("ellipsis")}</button>
    </div>
  </div>
  <div class="ui-card">
    <h3 class="ui-card-title">New customer</h3>
    <div class="ui-field"><label for="demo-email" class="ui-label">Email</label><input type="email" id="demo-email" class="ui-input" value="daniel@example.com"></div>
    <div class="ui-card-footer"><button type="button" class="ui-btn">${svg("plus")}Add customer</button><button type="button" class="ui-btn ui-btn-outline">Cancel</button></div>
  </div>
  <div class="ui-card">
    <p class="ui-stat-label">Sales today</p>
    <p class="ui-stat-value">RM 4,280</p>
    <div class="ui-row"><span class="ui-badge">+12%</span><span class="ui-badge ui-badge-warning">2 late orders</span></div>
  </div>
  <div class="ui-alert ui-alert-info" role="status">${svg("info")}<div class="ui-alert-body"><b>Prices include tax.</b> Change it in Settings, Billing.</div></div>
</div>
<p style="margin:16px 0 0;padding-top:12px;border-top:1px dashed var(--ui-border);font-size:13px;color:var(--ui-muted);display:flex;flex-wrap:wrap;align-items:center;gap:10px">
  <button type="button" class="btn btn-primary btn-sm">Old button</button> An old page with Bootstrap's own .btn-primary stays as it was.
</p>`;

const HTML = `<!-- Any page that loads ui.css -->
<button type="button" class="ui-btn">
  <svg class="ui-icon" …></svg>Send receipt
</button>
<button type="button" class="ui-btn ui-btn-soft">Edit</button>
<span class="ui-badge ui-badge-success ui-badge-dot">Paid</span>

<div class="ui-field">
  <label for="email" class="ui-label">Email</label>
  <input type="email" id="email" name="email" class="ui-input">
</div>`;

const CODE: Record<Fw, string> = {
  blade: `{{-- Add ui.css once, then copy any component --}}
<x-pt.button icon="send">Send receipt</x-pt.button>
<x-pt.button variant="soft">Edit</x-pt.button>
<x-pt.button variant="ghost" icon="ellipsis" label="More" />
<x-pt.badge color="success" dot>Paid</x-pt.badge>

<x-pt.input name="email" type="email" label="Email" />`,
  html: formatHtml(HTML),
  tailwind: formatHtml(toTailwind(HTML.replace("<!-- Any page that loads ui.css -->", "<!-- Tailwind v4 with the Tailwind ui.css -->"))),
};

/** "Make your theme once": pick a colour and a look, and real components follow. */
export function KitDemo() {
  const [brand, setBrand] = useState(BRANDS[0]);
  const [look, setLook] = useState<LookId>("modern");
  const [radius, setRadius] = useState(LOOKS.modern.radius);
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [fw, setFw] = useState<Fw>("blade");
  const css = useMemo(() => previewCss({ ...withLook(DEFAULT_UI, look), radius, colors: { ...DEFAULT_UI.colors, primary: brand } }), [brand, look, radius]);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div role="group" aria-label="Try a theme" className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-col gap-2">
          <p className="flex justify-between text-[13px] font-semibold">
            1 · Brand colour <span className="font-mono font-normal text-muted-foreground uppercase">{brand}</span>
          </p>
          <div role="group" aria-label="Brand colour" className="flex flex-wrap gap-2">
            {BRANDS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Brand colour ${c}`}
                aria-pressed={c === brand}
                onClick={() => setBrand(c)}
                style={{ background: c }}
                className="size-7.5 rounded-full border-2 border-card shadow-[0_0_0_1px_var(--border)] transition-transform hover:scale-110 aria-pressed:shadow-[0_0_0_2px_var(--primary)]"
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-semibold">Look</p>
          <Seg<LookId>
            label="Look"
            full
            value={look}
            options={[
              ["modern", "Modern"],
              ["soft", "Soft"],
              ["bold", "Bold"],
            ]}
            onChange={(l) => {
              setLook(l);
              setRadius(LOOKS[l].radius);
            }}
          />
        </div>
        <label className="flex flex-col gap-2">
          <span className="flex justify-between text-[13px] font-semibold">
            Corners <span className="font-mono font-normal text-muted-foreground">{radius}px</span>
          </span>
          <input type="range" min={0} max={20} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="accent-primary" aria-label="Corner size" />
        </label>
        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-semibold">Preview</p>
          <Seg
            label="Light or dark preview"
            full
            value={mode}
            options={[
              ["light", "Light"],
              ["dark", "Dark"],
            ]}
            onChange={setMode}
          />
        </div>
        <p className="text-[12.5px] text-muted-foreground">
          Theme Builder sets this and more (fonts, every colour, shadows, states and motion), then gives you one file: <span className="font-mono">ui.css</span>.
        </p>
        <Link href="/theme-builder" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90">
          Open Theme Builder <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <span className="rounded-md bg-muted px-2.5 py-1 font-mono text-xs text-muted-foreground">your-app.test/orders</span>
          <span className="text-[12.5px] text-muted-foreground">2 · Components, live in your theme</span>
        </div>
        <LazyFrame title="Example app page in the chosen theme" html={PREVIEW} theme={{ css, mode }} minHeight={360} />
        <div className="border-t border-border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-2.5 py-2">
            <Seg
              label="Code for"
              value={fw}
              options={[
                ["blade", "Blade"],
                ["html", "HTML"],
                ["tailwind", "Tailwind"],
              ]}
              onChange={setFw}
            />
            <CopyButton text={CODE[fw]} label={`Copy the ${fw === "blade" ? "Blade" : fw === "html" ? "HTML" : "Tailwind"} code`} />
          </div>
          <pre className={cn("max-h-64 overflow-auto whitespace-pre-wrap wrap-anywhere px-4 py-3 font-mono text-[12.5px] leading-relaxed text-zinc-300")}>
            <code dangerouslySetInnerHTML={{ __html: highlight(CODE[fw]) }} />
          </pre>
        </div>
      </div>
    </div>
  );
}
