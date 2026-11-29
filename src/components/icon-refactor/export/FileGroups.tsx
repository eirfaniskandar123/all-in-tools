"use client";

import { ChevronDown, FolderOpen, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { formatBytes } from "@/lib/icon-refactor/render";
import type { EditSettings, Format, GeneratedFile, Preset, Source } from "@/lib/icon-refactor/types";
import { PlatformBadge, Thumb } from "../preset-ui";
import { Card, checker, cx } from "../ui";

const ORDER: Format[] = ["png", "webp", "avif", "svg", "ico"];

export function FileGroups({
  files,
  presets,
  urls,
  source,
  edit,
  busy,
}: {
  files: GeneratedFile[];
  presets: Preset[];
  urls: Map<string, string>;
  source: Source;
  edit: EditSettings;
  busy: boolean;
}) {
  const [filter, setFilter] = useState<Format | "all">("all");
  const [open, setOpen] = useState<Set<string>>(() => new Set(presets[0] ? [presets[0].id] : []));

  const present = ORDER.filter((f) => files.some((x) => x.format === f));
  const active = filter !== "all" && !present.includes(filter) ? "all" : filter;
  const groups = useMemo(
    () =>
      presets
        .map((p) => {
          const all = files.filter((f) => f.presetId === p.id);
          return {
            preset: p,
            all,
            shown: active === "all" ? all : all.filter((f) => f.format === active),
            bytes: all.reduce((a, f) => a + f.bytes, 0),
            folders: [...new Set(all.map((f) => f.path.slice(0, f.path.length - f.name.length)))],
          };
        })
        .filter((g) => g.all.length),
    [presets, files, active],
  );
  const allOpen = groups.every((g) => open.has(g.preset.id));

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground">Files</h3>
          {busy && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", ...present] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cx(
                "rounded-full px-3 py-1 text-xs font-semibold transition",
                active === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {f === "all" ? `All ${files.length}` : `${f.toUpperCase()} ${files.filter((x) => x.format === f).length}`}
            </button>
          ))}
          <button
            onClick={() => setOpen(allOpen ? new Set() : new Set(groups.map((g) => g.preset.id)))}
            className="ml-1 text-xs font-medium text-primary hover:underline"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      </div>

      {!files.length && (
        <div className="px-5 py-12 text-center text-sm text-muted-foreground">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Generating icons…
        </div>
      )}

      <div className={cx("divide-y divide-border transition", busy && files.length > 0 && "opacity-60")}>
        {groups.map((g) => {
          const isOpen = open.has(g.preset.id);
          return (
            <div key={g.preset.id}>
              <button
                onClick={() => toggle(g.preset.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-surface"
              >
                <Thumb preset={g.preset} source={source} edit={edit} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-foreground">{g.preset.name}</span>
                    <PlatformBadge platform={g.preset.platform} />
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <FolderOpen className="h-3 w-3 shrink-0" />
                    <span className="truncate font-mono">{g.folders.length > 1 ? `${g.folders[0]} +${g.folders.length - 1}` : g.folders[0]}</span>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="font-semibold text-foreground">
                    {active === "all" ? g.all.length : `${g.shown.length} / ${g.all.length}`} files
                  </div>
                  <div className="tabular-nums text-muted-foreground">{formatBytes(g.bytes)}</div>
                </div>
                <ChevronDown className={cx("h-4 w-4 shrink-0 text-muted-foreground transition", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <table className="w-full text-sm">
                  <tbody>
                    {g.shown.map((f) => (
                      <tr key={f.key} className="border-t border-border bg-surface/40 hover:bg-surface">
                        <td className="py-2 pl-[4.25rem] pr-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={cx(
                                "grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-md border border-border",
                                f.presetId === "notification" ? "bg-slate-800" : checker,
                              )}
                            >
                              {f.format !== "ico" ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={urls.get(f.key)} alt="" className="max-h-5 max-w-5 object-contain" />
                              ) : (
                                <span className="text-[8px] font-bold text-muted-foreground">ICO</span>
                              )}
                            </div>
                            <span className="truncate font-medium text-foreground">{f.name}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 tabular-nums text-muted-foreground">
                          {f.format === "ico" ? "16 / 32 / 48" : f.format === "svg" ? "vector" : `${f.w} × ${f.h}`}
                        </td>
                        <td className="px-3 py-2">
                          <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase text-foreground">{f.format}</span>
                        </td>
                        <td
                          className={cx("whitespace-nowrap py-2 pl-3 pr-5 text-right tabular-nums", f.overBudget ? "font-semibold text-red-400" : "text-muted-foreground")}
                          title={f.overBudget ? "Over the target size" : f.qualityUsed ? `Quality ${Math.round(f.qualityUsed * 100)}%` : undefined}
                        >
                          {formatBytes(f.bytes)}
                        </td>
                      </tr>
                    ))}
                    {!g.shown.length && (
                      <tr>
                        <td colSpan={4} className="py-3 pl-[4.25rem] text-xs text-muted-foreground">
                          No {active.toString().toUpperCase()} files for this placement.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
