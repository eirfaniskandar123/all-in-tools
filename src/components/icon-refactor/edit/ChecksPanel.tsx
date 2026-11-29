"use client";

import { AlertTriangle, CheckCircle2, ChevronDown, Info, Wand2 } from "lucide-react";
import type { EditSettings, Warning } from "@/lib/icon-refactor/types";
import { Card, cx } from "../ui";

function Item({ w, onEdit }: { w: Warning; onEdit: (patch: Partial<EditSettings>) => void }) {
  const warn = w.level === "warn" || w.level === "error";
  return (
    <li
      className={cx(
        "flex gap-3 rounded-xl border p-3.5",
        warn ? "border-amber-500/40 bg-amber-500/10" : "border-primary/30 bg-accent/60",
      )}
    >
      {warn ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
      ) : (
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      )}
      <div className="min-w-0 flex-1">
        <div className={cx("text-sm font-semibold", warn ? "text-amber-200" : "text-primary")}>{w.title}</div>
        <p className={cx("mt-0.5 text-sm leading-relaxed", warn ? "text-amber-200" : "text-primary")}>{w.text}</p>
        {(w.presets?.length || w.action) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {w.presets?.map((p) => (
              <span key={p} className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                {p}
              </span>
            ))}
            {w.action && (
              <button
                onClick={() => onEdit(w.action!.patch)}
                className={cx(
                  "ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold shadow-sm",
                  warn ? "bg-amber-600 text-white hover:bg-amber-700" : "bg-primary text-primary-foreground hover:bg-primary/90",
                )}
              >
                <Wand2 className="h-3.5 w-3.5" />
                {w.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export function ChecksPanel({ warnings, onEdit }: { warnings: Warning[]; onEdit: (patch: Partial<EditSettings>) => void }) {
  const warn = warnings.filter((w) => w.level === "warn" || w.level === "error");
  const info = warnings.filter((w) => w.level === "info");
  const ok = warnings.filter((w) => w.level === "ok");
  const plural = (n: number, s: string) => `${n} ${s}${n === 1 ? "" : "s"}`;

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-foreground">Checks</h3>
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {warn.length > 0 && <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-200">{plural(warn.length, "warning")}</span>}
          {info.length > 0 && <span className="rounded-full bg-accent px-2.5 py-1 text-primary">{plural(info.length, "note")}</span>}
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-emerald-300">{ok.length} passed</span>
        </div>
      </div>

      {warn.length + info.length > 0 && (
        <ul className="mb-3 space-y-2">
          {[...warn, ...info].map((w) => (
            <Item key={w.id} w={w} onEdit={onEdit} />
          ))}
        </ul>
      )}

      {ok.length > 0 && (
        <details className="group rounded-xl border border-emerald-500/30 bg-emerald-500/10" open={warn.length === 0}>
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {plural(ok.length, "check")} passed
            <ChevronDown className="ml-auto h-4 w-4 transition group-open:rotate-180" />
          </summary>
          <ul className="space-y-2 px-3.5 pb-3">
            {ok.map((w) => (
              <li key={w.id} className="flex gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>
                  <span className="font-medium text-foreground">{w.title}</span>
                  <span className="text-muted-foreground"> · {w.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}
