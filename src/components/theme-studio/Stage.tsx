"use client";

import { AlertTriangle, Check, Copy, Info, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { STEPS, buildScale, contrast } from "@/lib/theme-studio/palette";
import { themeCss } from "@/lib/theme-studio/kit/css";
import { lookScss } from "@/lib/theme-studio/kit/feel";
import { TARGET_LABEL } from "@/lib/theme-studio/kit/guide";
import { themeFile } from "@/lib/theme-studio/kit/kit";
import { ink, isTemplate, kitTarget, type StudioTheme } from "@/lib/theme-studio/kit/model";
import { VERDICT_LABEL, checks, textNeedsFix, verdict, type Verdict } from "@/lib/theme-studio/kit/readability";
import { cn } from "@/lib/utils";
import { BootstrapFrame, type PreviewFont } from "./BootstrapFrame";
import { CodeBlock, useCopy } from "./CodeBlock";
import { TabBar, panelProps, type TabDef } from "./TabBar";
import { fmtSize, templateChips } from "./TemplateBox";
import { SAMPLE_PAGE } from "./samplePage";
import { useStudio, type StageTab } from "./studio";

const VERDICT_STYLE: Record<Verdict, string> = {
  pass: "bg-success-background text-success",
  large: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  fail: "bg-red-500/15 text-red-700 dark:text-red-300",
};

const Pill = ({ v, label }: { v: Verdict; label?: string }) => <span className={cn("whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium", VERDICT_STYLE[v])}>{label ?? VERDICT_LABEL[v]}</span>;

const Sample = ({ fg, bg }: { fg: string; bg: string }) => (
  <span aria-hidden="true" className="inline-grid h-7 w-9 shrink-0 place-items-center rounded-md text-[13px] font-semibold ring-1 ring-border" style={{ color: fg, background: bg }}>
    Aa
  </span>
);

/** The uploaded font in the form the preview frame needs, or null. */
export function usePreviewFont(theme: StudioTheme, fonts: Map<string, ArrayBuffer>): PreviewFont | null {
  const cf = theme.kit.fontSource === "upload" ? theme.kit.customFont : null;
  return useMemo(() => {
    if (!cf) return null;
    const faces = cf.faces.flatMap((f) => {
      const data = fonts.get(f.file);
      return data ? [{ weight: f.weight, style: f.style, data }] : [];
    });
    return faces.length ? { family: cf.family, faces } : null;
  }, [cf, fonts]);
}

function Colours({ theme }: { theme: StudioTheme }) {
  const [of, setOf] = useState("primary");
  const { copied, copy } = useCopy();
  const tpl = isTemplate(theme);
  const pal = theme.kit.palette;
  const target = pal.find((c) => c.name === of) ?? pal[0];
  const sc = buildScale(target.hex);
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      <p className="text-xs text-muted-foreground">Every colour in your theme. Pick a row to see its shades. Select a hex code to copy it.</p>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[480px] text-left text-[13px]">
          <thead className="bg-muted/60 text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Colour</th>
              <th className="px-3 py-2 font-medium">Hex</th>
              <th className="px-3 py-2 font-medium">From</th>
              <th className="px-3 py-2 font-medium">Text on it</th>
            </tr>
          </thead>
          <tbody>
            {pal.map((c, i) => {
              const on = ink(c.hex);
              const r = contrast(c.hex, on);
              const from = c.custom ? "Yours" : i === 0 && !c.def ? "Your choice" : c.def && c.hex !== c.def ? "Changed" : tpl ? "Template" : "Bootstrap";
              const sel = c.name === target.name;
              return (
                // Clicking anywhere on the row shows its shades; the name button keeps it reachable by keyboard.
                <tr key={c.name} onClick={() => setOf(c.name)} className={cn("cursor-pointer border-t border-border", sel ? "bg-accent" : "hover:bg-muted/50")}>
                  <td className="px-3 py-1.5">
                    <button type="button" aria-pressed={sel} onClick={() => setOf(c.name)} className="flex items-center gap-2 rounded font-medium">
                      <span className="size-5 rounded ring-1 ring-border" style={{ background: c.hex }} />
                      {c.name}
                    </button>
                  </td>
                  <td className="px-3 py-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void copy(c.name, c.hex.toUpperCase());
                      }}
                      aria-label={`Copy ${c.name} ${c.hex}`}
                      className="inline-flex items-center gap-1 rounded px-1 font-mono text-xs hover:bg-muted"
                    >
                      {c.hex.toUpperCase()}
                      {copied === c.name ? <Check className="size-3 text-success" /> : <Copy className="size-3 opacity-50" />}
                    </button>
                  </td>
                  <td className="px-3 py-1.5 text-xs text-muted-foreground">{from}</td>
                  <td className="px-3 py-1.5">
                    <span className="flex items-center gap-2">
                      <Sample fg={on} bg={c.hex} />
                      <span className="font-mono text-xs tabular-nums">{r.toFixed(1)} : 1</span>
                      <Pill v={verdict(r)} label={verdict(r) === "large" ? "Large only" : undefined} />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h3 className="text-sm font-semibold">{target.name} shades</h3>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
        {STEPS.map((st) => {
          const h = sc[st];
          const on = ink(h);
          const r = contrast(h, on);
          const lv = r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "Large" : "Low";
          const key = `${target.name}-${st}`;
          return (
            <li key={st}>
              <button
                type="button"
                onClick={() => copy(key, h.toUpperCase())}
                aria-label={`Copy ${target.name} ${st}, ${h}`}
                className={cn("flex h-[104px] w-full flex-col justify-between rounded-lg p-3 text-left transition-transform hover:-translate-y-0.5", st === "500" && "ring-2 ring-foreground/70 ring-offset-2 ring-offset-card")}
                style={{ background: h, color: on }}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">{st}</span>
                  {st === "500" && <span className="text-[11px] font-medium opacity-80">yours</span>}
                </span>
                <span className="font-mono text-sm font-medium">{copied === key ? "Copied" : h.toUpperCase()}</span>
                <span className="text-xs font-medium opacity-90">
                  {lv} · {r.toFixed(1)} : 1
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => copy("all", STEPS.map((s) => `--${target.name}-${s}: ${sc[s]};`).join("\n"))}>
          {copied === "all" ? <Check className="text-success" /> : <Copy />} Copy all as CSS
        </Button>
        <span className="text-xs text-muted-foreground">500 is your exact {target.name} colour. The note on each shade shows how readable its text is.</span>
      </div>
    </div>
  );
}

function Readability({ theme }: { theme: StudioTheme }) {
  const { setKit } = useStudio();
  const list = checks(theme);
  const pass = list.filter((c) => c.verdict === "pass").length;
  const offer = textNeedsFix(theme) || theme.kit.fixText;
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <div className="flex shrink-0 flex-col items-center rounded-xl border border-border bg-surface px-4 py-2">
          <b className="text-2xl font-semibold tabular-nums">{pass}</b>
          <span className="text-xs text-muted-foreground">of {list.length} pass</span>
        </div>
        <p className="text-xs text-muted-foreground">Contrast between text and what&apos;s behind it. Normal text needs 4.5 : 1, large text 3 : 1.</p>
      </div>
      {offer && (
        <label className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3 text-sm">
          <span>
            Fix text colours
            <span className="block text-xs text-muted-foreground">Darkens body and grey text just enough to pass.</span>
          </span>
          <Switch checked={theme.kit.fixText} onCheckedChange={(fixText) => setKit({ fixText })} aria-label="Fix text colours" />
        </label>
      )}
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
        {list.map((c, i) => (
          <li key={i} className="flex items-center gap-3 px-3 py-2 text-[13px]">
            <span className={cn("size-2 shrink-0 rounded-full", c.verdict === "pass" ? "bg-success" : c.verdict === "large" ? "bg-amber-500" : "bg-red-500")} />
            <span className="min-w-0 flex-1">
              {c.label} <em className="text-xs not-italic text-muted-foreground">· {c.mode}</em>
            </span>
            <Sample fg={c.fg} bg={c.bg} />
            <span className="w-16 text-right font-mono text-xs tabular-nums">{c.ratio.toFixed(1)} : 1</span>
            <Pill v={c.verdict} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function TemplateReport({ theme }: { theme: StudioTheme }) {
  const t = theme.kit.tpl!;
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <b className="text-sm font-semibold">{t.file}</b>
        <span className="text-xs text-muted-foreground">
          {fmtSize(t.bytes)}
          {t.version && ` · Bootstrap ${t.version}`}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {templateChips(t).map((c) => (
          <span key={c} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
            {c}
          </span>
        ))}
      </div>
      {t.parts.length > 0 && <p className="text-xs text-muted-foreground">Kept as your template made them: {t.parts.join(", ")}.</p>}
      {t.notes.length > 0 && (
        <>
          <h3 className="text-sm font-semibold">What we noticed</h3>
          <ul className="flex flex-col gap-2">
            {t.notes.map((n, i) => (
              <li key={i} className={cn("flex gap-2.5 rounded-lg border p-3 text-[13px] leading-relaxed", n.level === "warn" ? "border-amber-500/40 bg-amber-500/10" : "border-border bg-surface")}>
                {n.level === "warn" ? <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" aria-label="Check this" /> : <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-label="Note" />}
                <span>{n.text}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ThemeFile({ theme }: { theme: StudioTheme }) {
  const { setPage } = useStudio();
  const target = kitTarget(theme);
  if (target === "other")
    return (
      <div className="flex flex-col items-start gap-3 p-5 text-sm text-muted-foreground">
        <p>You picked {TARGET_LABEL.other}. Choose your format in Use in your project.</p>
        <Button size="sm" variant="outline" onClick={() => setPage("install")}>
          Open Use in your project
        </Button>
      </div>
    );
  const f = themeFile(theme);
  if (target === "vite") {
    const look = "resources/sass/purpletab/_look.scss";
    return (
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <CodeBlock title={f.path} code={f.code} download={f.path.split("/").pop()} maxHeight="min(45vh, 460px)" />
        <CodeBlock title={look} code={lookScss(theme)} download="_look.scss" maxHeight="min(45vh, 460px)" />
        <p className="text-xs text-muted-foreground">
          Both files are in the kit already, in <code className="font-mono">resources/sass/purpletab</code>. <code className="font-mono">_tokens.scss</code> has your colours, corners and spacing; <code className="font-mono">_look.scss</code> has the look and motion. Copy them from here when you only changed a setting.
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 p-4 sm:p-5">
      <CodeBlock title={f.path} code={f.code} download={f.path.split("/").pop()} maxHeight="min(60vh, 560px)" />
      <p className="text-xs text-muted-foreground">
        This file is in the kit already, at <code className="font-mono">{f.path}</code>. Copy it from here when you only changed a setting and want to update that one file.
      </p>
    </div>
  );
}

export function Stage() {
  const { theme, mode, setMode, stage, setStage, tplCss, fonts } = useStudio();
  const tpl = isTemplate(theme);
  const [reduce, setReduce] = useState(false);
  const [replay, setReplay] = useState(0);
  const css = useMemo(() => themeCss(theme, { preview: true, previewReduce: reduce }), [theme, reduce]);
  const font = usePreviewFont(theme, fonts);
  // When the motion changes, play the arriving messages again so the difference shows.
  const motionKey = `${theme.kit.motion}-${theme.kit.motionAnimate}-${reduce}`;
  const [lastMotion, setLastMotion] = useState(motionKey);
  if (motionKey !== lastMotion) {
    setLastMotion(motionKey);
    setReplay((n) => n + 1);
  }
  const warns = tpl ? theme.kit.tpl!.notes.filter((n) => n.level === "warn").length : 0;
  const read = useMemo(() => checks(theme), [theme]);
  const pass = read.filter((c) => c.verdict === "pass").length;
  const current: StageTab = stage === "tpl" && !tpl ? "preview" : stage;

  const tabs: TabDef<StageTab>[] = [
    { id: "preview", label: "Preview" },
    { id: "colours", label: "Colours", count: theme.kit.palette.length },
    { id: "read", label: "Readability", count: `${pass}/${read.length}`, warn: pass < read.length },
    ...(tpl ? [{ id: "tpl" as const, label: "Template", count: warns || "", warn: warns > 0 }] : []),
    { id: "file", label: "Theme file" },
  ];

  return (
    <section aria-label="Preview and details" className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <TabBar label="Preview and details" idPrefix="stage" tabs={tabs} value={current} onChange={setStage} size="sm" />
        <Segmented
          className="w-36 shrink-0"
          label="Preview mode"
          value={mode}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          onChange={setMode}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {current === "preview" && (
          <div {...panelProps("stage", "preview")} className="flex h-[640px] flex-col lg:h-full">
            {warns > 0 && (
              <button type="button" onClick={() => setStage("tpl")} className="flex w-full items-center gap-2 border-b border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-left text-[12.5px] text-amber-800 dark:text-amber-200">
                <AlertTriangle className="size-4 shrink-0 text-amber-500" aria-hidden="true" />
                {warns} thing{warns === 1 ? "" : "s"} in your template need a look. <u className="underline-offset-2">See the Template tab</u>
              </button>
            )}
            {tpl && !tplCss && (
              <p className="border-b border-border bg-surface px-3.5 py-2 text-[12.5px] text-muted-foreground">Showing plain Bootstrap with your theme. Choose your template file again in Start from to see the template too.</p>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border bg-muted/60 px-3 py-1.5">
              <span aria-hidden="true" className="flex items-center gap-1.5">
                <i className="size-2.5 rounded-full bg-red-400/70" />
                <i className="size-2.5 rounded-full bg-amber-400/70" />
                <i className="size-2.5 rounded-full bg-green-400/70" />
              </span>
              <span aria-hidden="true" className="min-w-0 flex-1 truncate rounded bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground">localhost:8000/orders/create</span>
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground" title="What people who turn motion off on their device see">
                <Switch checked={reduce} onCheckedChange={setReduce} aria-label="Preview as a reduce motion device" />
                Reduce motion
              </label>
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setReplay((n) => n + 1)}>
                <RotateCcw className="size-3.5" /> Replay
              </Button>
            </div>
            <p className="border-b border-border px-3 py-1.5 text-[11.5px] text-muted-foreground">Try it: press buttons, point at the number cards, open Export and Save order, open the FAQ.</p>
            <div className="min-h-0 flex-1">
              <BootstrapFrame
                title="Preview of a Bootstrap page with your theme"
                body={SAMPLE_PAGE(theme.name)}
                themeCss={css}
                mode={mode}
                templateCss={tpl ? tplCss : undefined}
                templateComplete={theme.kit.tpl?.complete}
                font={font}
                minHeight={420}
                replay={replay}
              />
            </div>
          </div>
        )}
        {current === "colours" && (
          <div {...panelProps("stage", "colours")}>
            <Colours theme={theme} />
          </div>
        )}
        {current === "read" && (
          <div {...panelProps("stage", "read")}>
            <Readability theme={theme} />
          </div>
        )}
        {current === "tpl" && (
          <div {...panelProps("stage", "tpl")}>
            <TemplateReport theme={theme} />
          </div>
        )}
        {current === "file" && (
          <div {...panelProps("stage", "file")}>
            <ThemeFile theme={theme} />
          </div>
        )}
      </div>
    </section>
  );
}
