"use client";

import { ArrowLeft, ArrowRight, CircleAlert, Info } from "lucide-react";
import Link from "next/link";
import { GROUPS, UI_COMPONENTS, filesFor, type UiComponent } from "@/lib/ui-theme/components";
import { iconFile, iconsIn } from "@/lib/ui-theme/components/icons";
import { NEEDS_BOOTSTRAP_JS, type Framework } from "@/lib/ui-theme/tailwind-native";
import { UI_VERSION } from "@/lib/ui-theme/versions";
import { CodeBox, CopyButton } from "./Code";
import { DocExample } from "./DocExample";
import { SearchButton, Sidebar, Toc } from "./Nav";
import { Playground } from "./Playground";
import { ScriptSetup, UI_JS_LINE, UI_JS_LINE_HTML } from "./ScriptSetup";
import { ThemeBar } from "./ThemeBar";
import { useLibrary } from "./useLibrary";
import { UpdateBanner, WhatsNewCard, WhatsNewLine } from "./WhatsNew";

const LINK = `<link rel="stylesheet" href="{{ asset('css/ui.css') }}">`;
const proseCode = "[&_code]:rounded [&_code]:border [&_code]:border-border [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-foreground";

/** "Before you start": ui.css once, then copy. */
const TW_LINES = `@import "tailwindcss";\n@import "./ui.css";`;

export function SetupNote({ html, fw = "bootstrap", both, script }: { html: boolean; fw?: Framework; both?: boolean; script?: boolean }) {
  const tw = fw === "tailwind";
  const scriptLine = html ? UI_JS_LINE_HTML : UI_JS_LINE;
  const line = tw ? TW_LINES : html ? `<link rel="stylesheet" href="css/ui.css">` : LINK;
  return (
    <div className="mt-5 flex gap-3 rounded-xl border border-primary/30 bg-accent/60 p-4 text-sm">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-2">
        {tw ? (
          <p>
            <b>Before you start:</b> save the Tailwind <code className="font-mono">ui.css</code> next to <code className="font-mono">resources/css/app.css</code> and import it after Tailwind. It adds utilities like{" "}
            <code className="font-mono">bg-ui-primary</code> and <code className="font-mono">rounded-ui</code>, all starting with <code className="font-mono">ui-</code>, so your own classes don&apos;t change.
          </p>
        ) : (
          <p>
            <b>Before you start:</b> add <code className="font-mono">ui.css</code> once, after Bootstrap. It has a default look, so that&apos;s all you need. Your own Bootstrap styles don&apos;t change.
          </p>
        )}
        <div className="flex items-start gap-2 overflow-hidden rounded-lg border border-border bg-surface px-3 py-1.5">
          <code className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere font-mono text-[12.5px] text-zinc-300">{line}</code>
          <CopyButton text={line} label="Copy the ui.css line" />
        </div>
        {script && (
          <>
            <p>
              {both ? "Select menus, colour fields and charts also need" : "This one also needs"} <code className="font-mono">ui.js</code>, the script for ui.css. Add it once, in your layout{tw ? "" : " after ui.css"}:
            </p>
            <div className="flex items-start gap-2 overflow-hidden rounded-lg border border-border bg-surface px-3 py-1.5">
              <code className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere font-mono text-[12.5px] text-zinc-300">{scriptLine}</code>
              <CopyButton text={scriptLine} label="Copy the ui.js line" />
            </div>
          </>
        )}
        <p className="text-muted-foreground">
          <a href={tw ? "/ui-tailwind.css" : "/ui.css"} download="ui.css" className="font-medium text-primary hover:underline">
            {tw ? "Download ui.css for Tailwind (default look)" : "Download ui.css (default look)"}
          </a>{" "}
          {both && (
            <>
              ·{" "}
              <a href="/ui-tailwind.css" download="ui.css" className="font-medium text-primary hover:underline">
                Tailwind v4 version
              </a>{" "}
            </>
          )}
          {script && (
            <>
              ·{" "}
              <a href="/ui.js" download="ui.js" className="font-medium text-primary hover:underline">
                Download ui.js
              </a>{" "}
            </>
          )}
          · Want your own colours, font and corners?{" "}
          <Link href="/theme-builder" className="font-medium text-primary hover:underline">
            Make your own in Theme Builder
          </Link>{" "}
          (optional).
        </p>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 pt-10">
      <h2 id={`${id}-h`} className="mb-3 text-xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Files({ c, fw }: { c: UiComponent; fw: Framework }) {
  const files = filesFor(c);
  const icons = [...new Set([...c.examples.flatMap((e) => iconsIn(e.blade)), ...files.flatMap((f) => [...iconsIn(f.source), ...(f.icons ?? [])])])];
  const bootstrapOnly = NEEDS_BOOTSTRAP_JS.includes(c.id);
  return (
    <Section id="files" title="Component files">
      <p className={`mb-3 max-w-[68ch] text-muted-foreground ${proseCode}`}>
        For Blade, save {files.length > 1 ? "these files" : "this file"} once in <code>resources/views/components/pt</code>. Then use <code>&lt;{c.tag}&gt;</code> anywhere. Plain HTML needs no files: copy the HTML from the examples.
        {fw === "tailwind" &&
          (bootstrapOnly ? (
            <>
              {" "}
              <b className="text-foreground">In a Tailwind project:</b> this one uses Bootstrap&apos;s JavaScript, so copy the Tailwind HTML instead.
            </>
          ) : (
            <>
              {" "}
              <b className="text-foreground">In a Tailwind project</b> the same files work: they use the <code>ui-</code> classes that come with the Tailwind ui.css.
            </>
          ))}
      </p>
      <div className="flex flex-col gap-3">
        {files.map((f) => (
          <CodeBox key={f.id} title={`resources/views/components/pt/${f.id}.blade.php`} code={f.source} copyLabel={`Copy ${f.id}.blade.php`} maxHeight={420} />
        ))}
      </div>
      {icons.length > 0 && (
        <details className="mt-4 rounded-xl border border-border bg-card">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
            Icon files used on this page <span className="font-normal text-muted-foreground">({icons.join(", ")})</span>
          </summary>
          <div className="flex flex-col gap-3 border-t border-border p-4">
            <p className={`text-sm text-muted-foreground ${proseCode}`}>
              Save each as <code>resources/views/icons/name.blade.php</code>. Every other icon is on the{" "}
              <Link href="/icons" className="font-medium text-primary hover:underline">
                Icons page
              </Link>
              .
            </p>
            {icons.map((n) => (
              <CodeBox key={n} title={`resources/views/icons/${n}.blade.php`} code={iconFile(n)} copyLabel={`Copy the ${n} icon`} />
            ))}
          </div>
        </details>
      )}
    </Section>
  );
}

export function ComponentDoc({ id }: { id: string }) {
  const lib = useLibrary();
  const i = UI_COMPONENTS.findIndex((x) => x.id === id);
  const c = UI_COMPONENTS[i];
  const prev = UI_COMPONENTS[i - 1];
  const next = UI_COMPONENTS[i + 1];
  const group = GROUPS.find((g) => g.id === c.group)!;
  const toc: [string, string][] = [
    ...(c.id === "button" ? ([["playground", "Playground"]] as [string, string][]) : []),
    ...c.examples.map((e) => [e.id, e.title] as [string, string]),
    ...(c.script ? ([["script", "ui.js"]] as [string, string][]) : []),
    ["options", "Options"],
    ["accessibility", "Accessibility"],
    ["files", "Component files"],
    ...(c.usage ? ([["usage", "In a real page"]] as [string, string][]) : []),
  ];
  return (
    <div className="mx-auto grid max-w-360 grid-cols-[minmax(0,1fr)] gap-x-10 px-4 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_12rem]">
      <Sidebar current={c.id} />
      <main className="min-w-0 pb-20 pt-6">
        <div className="mb-4 flex justify-end">
          <SearchButton />
        </div>
        <WhatsNewLine lib={lib} />
        <p className="text-sm font-medium text-primary">{group.label}</p>
        <h1 className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-3xl font-semibold tracking-tight sm:text-4xl">
          {c.name}
          {c.since === UI_VERSION && <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-semibold tracking-normal text-accent-foreground">New in v{UI_VERSION}</span>}
        </h1>
        <p className="mt-2 max-w-[64ch] text-lg text-muted-foreground">{c.lede}</p>
        <p className="mt-3">
          <code className="rounded-md bg-muted px-2 py-1 font-mono text-sm">&lt;{c.tag}&gt;</code>
        </p>
        <SetupNote html={lib.lang === "html"} fw={lib.fw} script={c.script || filesFor(c).some((x) => x.script)} />
        <div className="mt-6" />
        <ThemeBar lib={lib} />
        <UpdateBanner lib={lib} />
        {lib.fileVersion !== null && lib.fileVersion < (c.since ?? 1) && (
          <p className="mt-4 flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-sm text-amber-100/90">
            <CircleAlert className="size-4 shrink-0 text-amber-400" aria-hidden="true" />
            Your ui.css (version {lib.fileVersion}) doesn&apos;t have the {c.name.toLowerCase()} yet. The previews show it with the updated file.
          </p>
        )}
        {c.id === "button" && <Playground lib={lib} />}
        {c.examples.map((e) => (
          <DocExample key={e.id} c={c} e={e} lib={lib} />
        ))}

        {c.script && (
          <Section id="script" title="ui.js, the script">
            <ScriptSetup html={lib.lang === "html"} />
          </Section>
        )}

        <Section id="options" title="Options">
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-130 text-left text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Option
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Default
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    What it does
                  </th>
                </tr>
              </thead>
              <tbody>
                {c.options.map(([name, def, what]) => (
                  <tr key={name} className="border-t border-border align-top">
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-foreground">{name}</td>
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{def}</td>
                    <td className="px-3 py-2">{what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className={`flex max-w-[68ch] list-disc flex-col gap-1.5 pl-5 text-muted-foreground ${proseCode}`}>
            {c.a11y.map((a) => (
              <li key={a} dangerouslySetInnerHTML={{ __html: a }} />
            ))}
          </ul>
        </Section>

        <Files c={c} fw={lib.fw} />

        {c.usage && (
          <Section id="usage" title="In a real page">
            <CodeBox title="With data from your controller" code={c.usage} copyLabel="Copy the real page example" />
          </Section>
        )}

        <nav aria-label="Next and previous" className="mt-14 grid grid-cols-2 gap-3 border-t border-border pt-6">
          {prev ? (
            <Link href={`/components/${prev.id}`} className="flex flex-col rounded-xl border border-border px-4 py-3 font-medium hover:border-primary/60">
              <span className="text-xs font-normal text-muted-foreground">Previous</span>
              <span className="flex items-center gap-1.5">
                <ArrowLeft className="size-4" aria-hidden="true" />
                {prev.name}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/components/${next.id}`} className="flex flex-col items-end rounded-xl border border-border px-4 py-3 text-right font-medium hover:border-primary/60">
              <span className="text-xs font-normal text-muted-foreground">Next</span>
              <span className="flex items-center gap-1.5">
                {next.name}
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          )}
        </nav>
      </main>
      <Toc items={toc} top={<WhatsNewCard lib={lib} />} />
    </div>
  );
}
