"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BootstrapFrame } from "@/components/theme-studio/BootstrapFrame";
import { btnBlade, btnHtml, type Btn } from "@/lib/ui-theme/components/button";
import { forcedStatesCss } from "@/lib/ui-theme/library";
import { cn } from "@/lib/utils";
import { CopyButton, highlight } from "./Code";
import type { Library } from "./useLibrary";

const STATES = { normal: "", hover: "is-hover", focus: "is-focus", pressed: "is-hover is-active", disabled: "", loading: "" } as const;
type State = keyof typeof STATES;
/** Real frame widths, so the real md: and lg: media rules apply inside. */
const WIDTHS = { phone: 375, tablet: 768, desktop: 1200 } as const;
type Device = keyof typeof WIDTHS;

/**
 * A frame at its real width, scaled down to fit when the column is narrower. The page inside
 * still sees the full width, so screen-size classes switch exactly as they would on a device.
 */
function DeviceFrame({ width, children }: { width: number; children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const [height, setHeight] = useState(150);
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      if (outer.current) setAvail(outer.current.clientWidth);
      if (inner.current) setHeight(inner.current.offsetHeight);
    });
    if (outer.current) ro.observe(outer.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);
  const scale = avail && width > avail ? avail / width : 1;
  return (
    <div ref={outer} className="overflow-hidden" style={{ height: height * scale }}>
      <div
        ref={inner}
        className="overflow-hidden rounded-lg ring-1 ring-border"
        style={{ width, transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: "top left", margin: scale < 1 ? 0 : "0 auto" }}
      >
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs text-muted-foreground">
      {label}
      {children}
    </label>
  );
}
const selectCls = "h-8 min-w-0 rounded-md border border-border bg-card px-1.5 text-[13px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Build one button and see it in every state, at phone, tablet and desktop width. */
export function Playground({ lib }: { lib: Library }) {
  const [p, setP] = useState({ variant: "solid" as NonNullable<Btn["variant"]>, color: "primary", shade: "base", size: "sm" as NonNullable<Btn["size"]>, sizeMd: "lg" as Btn["size"] | "same", icon: "start", state: "normal" as State, device: "phone" as Device });
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => setP((x) => ({ ...x, [k]: v }));

  const btn: Btn = {
    label: "Save order",
    variant: p.variant,
    color: p.shade === "base" ? p.color : `${p.color}-${p.shade}`,
    size: p.size,
    sizeMd: p.sizeMd === "same" ? undefined : p.sizeMd,
    icon: p.icon === "none" ? undefined : "check",
    iconEnd: p.icon === "end",
    iconOnly: p.icon === "only",
    disabled: p.state === "disabled",
    loading: p.state === "loading",
  };
  const forced = STATES[p.state];
  const previewHtml = btnHtml(btn).replace(/class="ui-btn/, `class="${forced ? `${forced} ` : ""}ui-btn`);
  const code = lib.lang === "blade" ? btnBlade(btn) : btnHtml(btn);
  const css = useMemo(() => `${lib.css}\n${forcedStatesCss(lib.css)}`, [lib.css]);
  const width = WIDTHS[p.device];

  return (
    <section id="playground" aria-labelledby="playground-h" className="scroll-mt-20 pt-8">
      <h2 id="playground-h" className="text-xl font-semibold tracking-tight">
        Playground
      </h2>
      <p className="mb-3 mt-1 max-w-[68ch] text-muted-foreground">Build a button and see it in every state, and at phone, tablet and desktop width. The code below changes as you go.</p>
      <div className="grid overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="grid grid-cols-2 gap-2.5 border-b border-border bg-surface p-3 md:grid-cols-1 md:border-b-0 md:border-r">
          <Field label="Style">
            <select className={selectCls} value={p.variant} onChange={(e) => set("variant", e.target.value as typeof p.variant)}>
              {["solid", "soft", "outline", "ghost", "link"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Colour">
            <select className={selectCls} value={p.color} onChange={(e) => set("color", e.target.value)}>
              {["primary", "secondary", "success", "danger", "warning", "info"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Shade">
            <select className={selectCls} value={p.shade} onChange={(e) => set("shade", e.target.value)}>
              <option value="base">Your colour</option>
              {["400", "500", "600", "700", "800"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Size on phones">
            <select className={selectCls} value={p.size} onChange={(e) => set("size", e.target.value as typeof p.size)}>
              <option value="sm">sm</option>
              <option value="md">normal</option>
              <option value="lg">lg</option>
            </select>
          </Field>
          <Field label="From tablets up (md:)">
            <select className={selectCls} value={p.sizeMd} onChange={(e) => set("sizeMd", e.target.value as typeof p.sizeMd)}>
              <option value="same">the same</option>
              <option value="sm">sm</option>
              <option value="md">normal</option>
              <option value="lg">lg</option>
            </select>
          </Field>
          <Field label="Icon">
            <select className={selectCls} value={p.icon} onChange={(e) => set("icon", e.target.value)}>
              <option value="none">none</option>
              <option value="start">before the text</option>
              <option value="end">after the text</option>
              <option value="only">icon only</option>
            </select>
          </Field>
          <Field label="Show the state">
            <select className={selectCls} value={p.state} onChange={(e) => set("state", e.target.value as State)}>
              {Object.keys(STATES).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
            <div role="group" aria-label="Preview width" className="inline-flex gap-0.5 rounded-lg border border-border bg-surface p-0.5">
              {(Object.keys(WIDTHS) as Device[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={p.device === d}
                  onClick={() => set("device", d)}
                  className={cn("h-7 rounded-md px-2.5 text-xs font-medium capitalize", p.device === d ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {d}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-muted-foreground">{width}px wide</span>
          </div>
          <div className="bg-surface p-3">
            <DeviceFrame width={width}>
              <BootstrapFrame title="Playground preview" body={`<div class="d-flex justify-content-center p-5">${previewHtml}</div>`} themeCss={css} mode={lib.mode} fit minHeight={150} />
            </DeviceFrame>
          </div>
          <div className="flex items-start gap-2 border-t border-border bg-surface p-3">
            <pre className="min-w-0 flex-1 overflow-x-auto font-mono text-[12.5px] leading-relaxed text-zinc-300">
              <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
            </pre>
            <CopyButton text={code} label={`Copy the playground ${lib.lang === "blade" ? "Blade" : "HTML"}`} />
          </div>
        </div>
      </div>
    </section>
  );
}
