"use client";

import { useMemo, useState } from "react";
import { BootstrapFrame } from "./BootstrapFrame";
import { btnBlade, btnHtml, type Btn } from "@/lib/ui-theme/components/button";
import { formatHtml } from "@/lib/ui-theme/format-html";
import { forcedStatesCss } from "@/lib/ui-theme/library";
import { SelectMenu } from "@/components/ui/select-menu";
import { UI_COLORS, colorHex, colorNames } from "@/lib/ui-theme/settings";
import { cn } from "@/lib/utils";
import { CopyButton, highlight } from "./Code";
import { DEVICE_WIDTHS, DeviceFrame, type Device } from "./DeviceFrame";
import type { Library } from "./useLibrary";

const STATES = { normal: "", hover: "is-hover", focus: "is-focus", pressed: "is-hover is-active", disabled: "", loading: "" } as const;
type State = keyof typeof STATES;
const WIDTHS = DEVICE_WIDTHS;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 text-xs text-muted-foreground">
      <span aria-hidden="true">{label}</span>
      {children}
    </div>
  );
}
const sel = { size: "sm" as const, className: "w-full bg-card" };

/** Build one button and see it in every state, at phone, tablet and desktop width. */
export function Playground({ lib }: { lib: Library }) {
  const [p, setP] = useState({ variant: "solid" as NonNullable<Btn["variant"]>, color: "primary", shade: "base", size: "sm" as NonNullable<Btn["size"]>, sizeMd: "lg" as NonNullable<Btn["size"]> | "same", icon: "start", state: "normal" as State, device: "phone" as Device });
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => setP((x) => ({ ...x, [k]: v }));
  const theme = lib.theme.settings;
  // A colour this theme doesn't have (another theme's own) falls back to primary.
  const color = colorNames(theme).includes(p.color) ? p.color : "primary";

  const btn: Btn = {
    label: "Save order",
    variant: p.variant,
    color: p.shade === "base" ? color : `${color}-${p.shade}`,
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
  const code = lib.lang === "blade" ? btnBlade(btn) : formatHtml(btnHtml(btn));
  const css = useMemo(() => `${lib.css}\n${forcedStatesCss(lib.css)}`, [lib.css]);
  const width = WIDTHS[p.device];

  return (
    <section id="playground" aria-labelledby="playground-h" className="scroll-mt-20 pt-16">
      <h2 id="playground-h" className="text-2xl font-semibold tracking-tight">
        Playground
      </h2>
      <p className="mb-3 mt-1 max-w-[68ch] text-muted-foreground">Build a button and see it in every state, and at phone, tablet and desktop width. The code below changes as you go.</p>
      <div className="grid overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="grid grid-cols-2 gap-2.5 border-b border-border bg-surface p-3 md:grid-cols-1 md:border-b-0 md:border-r">
          <Field label="Style">
            <SelectMenu {...sel} label="Style" value={p.variant} onChange={(v) => set("variant", v)} items={(["solid", "soft", "outline", "ghost", "link"] as const).map((v) => ({ value: v, label: v }))} />
          </Field>
          <Field label="Colour">
            <SelectMenu
              {...sel}
              label="Colour"
              value={color}
              onChange={(v) => set("color", v)}
              groups={[
                { items: UI_COLORS.map((c) => ({ value: c, label: c, dot: colorHex(theme, c) })) },
                ...(theme.extraColors.length ? [{ label: "This theme's own", items: theme.extraColors.map((c) => ({ value: c.name, label: c.name, dot: c.hex })) }] : []),
              ]}
            />
          </Field>
          <Field label="Shade">
            <SelectMenu {...sel} label="Shade" value={p.shade} onChange={(v) => set("shade", v)} items={[{ value: "base", label: "Your colour" }, ...["400", "500", "600", "700", "800"].map((v) => ({ value: v, label: v }))]} />
          </Field>
          <Field label="Size on phones">
            <SelectMenu {...sel} label="Size on phones" value={p.size} onChange={(v) => set("size", v)} items={[{ value: "sm" as const, label: "sm" }, { value: "md" as const, label: "normal" }, { value: "lg" as const, label: "lg" }]} />
          </Field>
          <Field label="From tablets up (md:)">
            <SelectMenu
              {...sel}
              label="From tablets up (md:)"
              value={p.sizeMd}
              onChange={(v) => set("sizeMd", v)}
              items={[{ value: "same" as const, label: "the same" }, { value: "sm" as const, label: "sm" }, { value: "md" as const, label: "normal" }, { value: "lg" as const, label: "lg" }]}
            />
          </Field>
          <Field label="Icon">
            <SelectMenu
              {...sel}
              label="Icon"
              value={p.icon}
              onChange={(v) => set("icon", v)}
              items={[
                { value: "none", label: "none" },
                { value: "start", label: "before the text" },
                { value: "end", label: "after the text" },
                { value: "only", label: "icon only" },
              ]}
            />
          </Field>
          <Field label="Show the state">
            <SelectMenu {...sel} label="Show the state" value={p.state} onChange={(v) => set("state", v)} items={(Object.keys(STATES) as State[]).map((v) => ({ value: v, label: v }))} />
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
              <BootstrapFrame title="Playground preview" body={`<div class="d-flex justify-content-center p-5">${previewHtml}</div>`} themeCss={css} mode={lib.mode} font={lib.font} fit minHeight={150} />
            </DeviceFrame>
          </div>
          <div className="flex items-start gap-2 border-t border-border bg-surface p-3">
            <pre className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere font-mono text-[12.5px] leading-relaxed text-zinc-300">
              <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
            </pre>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <div role="group" aria-label="Code to show" className="inline-flex gap-0.5 rounded-lg border border-border bg-card p-0.5">
                {(["html", "blade"] as const).map((l) => (
                  <button key={l} type="button" aria-pressed={lib.lang === l} onClick={() => lib.setLang(l)} className={cn("h-7 rounded-md px-2.5 text-xs font-medium", lib.lang === l ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}>
                    {l === "html" ? "HTML" : "Blade"}
                  </button>
                ))}
              </div>
              <CopyButton text={code} label={`Copy the playground ${lib.lang === "blade" ? "Blade" : "HTML"}`} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
