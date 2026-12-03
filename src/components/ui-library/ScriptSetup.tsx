"use client";

import { Download } from "lucide-react";
import { UI_JS, UI_SCRIPT } from "@/lib/ui-theme/ui-script-text";
import { CodeBox, CopyButton } from "./Code";

/** The ui.js line for a Laravel layout, and for a plain HTML page. */
export const UI_JS_LINE = `<script src="{{ asset('js/ui.js') }}" defer></script>`;
export const UI_JS_LINE_HTML = `<script src="js/ui.js" defer></script>`;

const kb = (s: string) => `${Math.round(s.length / 1024)} KB`;

/** One line to copy, with its copy button. */
export function CodeLine({ code, label }: { code: string; label: string }) {
  return (
    <div className="flex items-start gap-2 overflow-hidden rounded-lg border border-border bg-surface px-3 py-1.5">
      <code className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere font-mono text-[12.5px] text-zinc-300">{code}</code>
      <CopyButton text={code} label={label} />
    </div>
  );
}

/**
 * How to add ui.js: the file next to ui.css (one line), or the same script pasted into the page.
 * Used on the component pages that need it, What's new and Theme Builder.
 */
export function ScriptSetup({ html = false, compact = false }: { html?: boolean; compact?: boolean }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      {!compact && (
        <p className="max-w-[68ch] text-muted-foreground">
          <b className="text-foreground">ui.js</b> is one small script ({kb(UI_JS)}, no library) for everything that needs one: select menus, colour fields and charts. It&apos;s the same for every theme. Save it in{" "}
          <code className="font-mono text-foreground">public/js</code> and add it once, in your layout next to ui.css.
        </p>
      )}
      <CodeLine code={html ? UI_JS_LINE_HTML : UI_JS_LINE} label="Copy the ui.js line" />
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
        <a href="/ui.js" download="ui.js" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
          <Download className="size-3.5" aria-hidden="true" /> Download ui.js
        </a>
        <span>For content added later (Livewire, fetch), call <code className="font-mono text-foreground">uiEnhance(element)</code>. Charts redraw by themselves when their table changes.</span>
      </p>
      <details className="group rounded-lg border border-border bg-card">
        <summary className="cursor-pointer select-none px-3 py-2 font-medium text-muted-foreground hover:text-foreground">Or paste the script into the page instead</summary>
        <div className="border-t border-border p-3">
          <p className="mb-2 text-muted-foreground">The same script, for a single page or when you can&apos;t add a file. Paste it once, before <code className="font-mono text-foreground">&lt;/body&gt;</code>. Loading it twice is fine.</p>
          <CodeBox title="Once per page, before </body>" code={UI_SCRIPT} copyLabel="Copy the script" maxHeight={320} />
        </div>
      </details>
    </div>
  );
}
