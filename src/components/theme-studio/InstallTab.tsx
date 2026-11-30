"use client";

import { AlertTriangle, Check, Download, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { downloadBlob } from "@/lib/image/process";
import { COMPONENTS } from "@/lib/theme-studio/kit/components";
import { BEFORE, afterExample, guideFaq, guideRules, guideSteps, themeFilePath, updateSteps, type GuideStep } from "@/lib/theme-studio/kit/guide";
import { kitFiles, kitName, missingFonts, themeFile, treeLines, type KitFile } from "@/lib/theme-studio/kit/kit";
import { TPL_PATH, kitTarget, type StudioTheme } from "@/lib/theme-studio/kit/model";
import { cn } from "@/lib/utils";
import { CodeBlock, RichText } from "./CodeBlock";
import { OtherExports } from "./OtherExports";
import { useStudio } from "./studio";

async function zipKit(files: KitFile[]) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const f of files) zip.file(f.path, f.data);
  return zip.generateAsync({ type: "blob" });
}

function DownloadStep({ theme, files }: { theme: StudioTheme; files: KitFile[] }) {
  const { fonts } = useStudio();
  const [busy, setBusy] = useState(false);
  const target = kitTarget(theme);
  const lost = missingFonts(theme, fonts);
  const tree = useMemo(() => treeLines(files.map((f) => f.path)), [files]);
  const tf = themeFile(theme);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              downloadBlob(await zipKit(files), kitName(theme));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Download /> {busy ? "Making the kit…" : `Download ${kitName(theme)}`}
        </Button>
        <Button variant="outline" onClick={() => downloadBlob(new Blob([tf.code], { type: "text/plain" }), tf.path.split("/").pop()!)}>
          Download theme file only
        </Button>
      </div>
      {lost.length > 0 && (
        <p className="flex gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="size-4 shrink-0 text-amber-500" aria-hidden="true" />
          Your font files aren&apos;t in this browser any more, so the kit won&apos;t include {lost.join(", ")}. Upload them again in Text, or copy them into {target === "html" ? "fonts/" : "public/fonts/"} yourself.
        </p>
      )}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border bg-card px-3.5 py-2 font-mono text-xs text-muted-foreground">What&apos;s inside, and where it goes</div>
        <pre aria-label="Files in the kit" className="max-h-80 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed">
          {tree.map((l, i) => (
            <span key={i} className={cn("block", l.dir ? "text-foreground" : "text-muted-foreground")}>
              {l.text}
            </span>
          ))}
        </pre>
      </div>
      <p className="flex gap-2 text-xs text-muted-foreground">
        <Check className="size-4 shrink-0 text-success" aria-hidden="true" />
        <span>
          {target === "template" ? (
            <>
              Only <b className="text-foreground">purpletab-theme.css</b> changes when you edit your theme. Your template&apos;s files are never edited.
            </>
          ) : (
            <>
              {target === "vite" ? (
                <>
                  Only <code className="font-mono text-foreground">_tokens.scss</code> and <code className="font-mono text-foreground">_look.scss</code> in <code className="font-mono text-foreground">resources/sass/purpletab</code> change when you edit your theme.
                </>
              ) : (
                <>
                  Only <code className="font-mono text-foreground">{themeFilePath(theme)}</code> changes when you edit your theme.
                </>
              )}
            </>
          )}{" "}
          Your components keep working because they never contain colours or sizes.
        </span>
      </p>
    </div>
  );
}

function StepExtra({ step, theme, files }: { step: GuideStep; theme: StudioTheme; files: KitFile[] }) {
  const target = kitTarget(theme);
  if (step.kind === "download") return <DownloadStep theme={theme} files={files} />;
  if (step.kind === "pair")
    return (
      <div className="grid gap-3 xl:grid-cols-2">
        <CodeBlock title="Before · resources/views/orders/create.blade.php" code={BEFORE} />
        <CodeBlock title="After · resources/views/orders/create.blade.php" code={afterExample(theme)} />
      </div>
    );
  if (step.kind === "pairHtml") return <CodeBlock title="orders.html" code={afterExample(theme)} />;
  if (step.kind === "styleguide")
    return (
      <>
        {step.code && <CodeBlock title={step.code.file} code={step.code.body} diff={step.code.diff} />}
        <div aria-hidden="true" className="overflow-hidden rounded-xl border border-border">
          <div className="flex items-center gap-1.5 border-b border-border bg-muted/60 px-3 py-1.5">
            <i className="size-2.5 rounded-full bg-red-400/70" />
            <i className="size-2.5 rounded-full bg-amber-400/70" />
            <i className="size-2.5 rounded-full bg-green-400/70" />
            <span className="ml-2 rounded bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{target === "html" ? "styleguide.html" : "localhost:8000/styleguide"}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-surface p-3">
            {COMPONENTS.filter((c) => !(target === "template" && c.layoutOnly)).map((c) => (
              <span key={c.id} className="rounded-md border border-border bg-card px-2 py-1 text-xs">
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </>
    );
  return step.code ? <CodeBlock title={step.code.file} code={step.code.body} diff={step.code.diff} /> : null;
}

function TemplatePath() {
  const { theme, setKit } = useStudio();
  const [draft, setDraft] = useState(theme.kit.tplPath);
  const ok = TPL_PATH.test(draft.replace(/^\/+/, "").replace(/^public\//, ""));
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-4">
      <label htmlFor="tpl-path" className="text-sm font-medium">
        Where is your template&apos;s CSS file?
      </label>
      <div className="flex items-center gap-1 font-mono text-sm">
        <span className="text-muted-foreground">public/</span>
        <Input
          id="tpl-path"
          value={draft}
          spellCheck={false}
          aria-invalid={!ok}
          className="font-mono"
          onChange={(e) => {
            setDraft(e.target.value);
            const v = e.target.value.trim().replace(/^\/+/, "").replace(/^public\//, "");
            if (TPL_PATH.test(v)) setKit({ tplPath: v });
          }}
        />
      </div>
      <p className={cn("text-xs", ok ? "text-muted-foreground" : "text-red-600 dark:text-red-300")}>
        {ok ? "The steps and the kit use this path. Your theme file goes in the same folder." : "Use the path inside public, ending in .css, for example assets/css/styles.css."}
      </p>
    </div>
  );
}

export function InstallTab() {
  const { theme, fonts } = useStudio();
  const target = kitTarget(theme);
  const files = useMemo(() => kitFiles(theme, fonts), [theme, fonts]);
  if (target === "other") return <OtherExports />;
  const steps = guideSteps(theme);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-4">
        {target === "template" && <TemplatePath />}
        <ol className="flex flex-col gap-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <h3 className="pt-1 font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <RichText text={s.text} />
                </p>
                <StepExtra step={s} theme={theme} files={files} />
              </div>
            </li>
          ))}
        </ol>
      </div>
      <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:h-fit">
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold">Rules for new pages</h3>
          <ul className="flex flex-col gap-2.5 text-[13px] leading-relaxed text-muted-foreground">
            {guideRules(theme).map((r) => (
              <li key={r.title} className="flex gap-2">
                {r.ok ? <Check className="mt-0.5 size-4 shrink-0 text-success" aria-label="Do" /> : <X className="mt-0.5 size-4 shrink-0 text-red-500" aria-label="Don't" />}
                <span>
                  <b className="font-semibold text-foreground">{r.title}</b> <RichText text={r.text} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold">Change your theme later</h3>
          <ol className="flex list-decimal flex-col gap-2 pl-4 text-[13px] leading-relaxed text-muted-foreground">
            {updateSteps(theme).map((u) => (
              <li key={u}>
                <RichText text={u} />
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-2 text-sm font-semibold">Something not working?</h3>
          <div className="flex flex-col divide-y divide-border">
            {guideFaq(theme).map(([q, a]) => (
              <details key={q} className="py-2 text-[13px]">
                <summary className="cursor-pointer font-medium">{q}</summary>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
