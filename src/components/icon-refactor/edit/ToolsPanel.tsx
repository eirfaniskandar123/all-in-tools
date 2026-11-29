"use client";

import { Crop, Droplet, PaintBucket, Scaling } from "lucide-react";
import { effectiveSettings } from "@/lib/icon-refactor/render";
import type { EditSettings, Preset } from "@/lib/icon-refactor/types";
import { Swatch } from "../preset-ui";
import { Card, PanelSection, Segmented, Slider, Toggle, checker, cx } from "../ui";

const SWATCHES: { color: string | null; name: string }[] = [
  { color: null, name: "Transparent" },
  { color: "#FFFFFF", name: "White" },
  { color: "#0F172A", name: "Navy" },
  { color: "#2563EB", name: "Blue" },
  { color: "#F59E0B", name: "Amber" },
];

/** How each selected placement will be coloured, so locked platform rules are visible. */
function tintFor(p: Preset, edit: EditSettings): { color?: string; label: string; locked?: boolean } {
  const t = effectiveSettings(edit, p).tint;
  if (p.tintLocked)
    return {
      color: t ?? undefined,
      label: `${t === "#FFFFFF" ? "White" : "Black"} · locked by ${p.platform === "ios" ? "iOS" : "Android"}`,
      locked: true,
    };
  if (!t) return { label: "Full colour" };
  return { color: t, label: edit.tint ? "Your tint" : "Default dark" };
}

export function ToolsPanel({
  edit,
  presets,
  onEdit,
}: {
  edit: EditSettings;
  presets: Preset[];
  onEdit: (patch: Partial<EditSettings>) => void;
}) {
  const named = SWATCHES.find((s) => s.color === edit.background);
  const customBg = edit.background && !named ? edit.background : "#10B981";
  const bgLabel = named ? `${named.name}${named.color ? ` · ${named.color}` : ""}` : `Custom · ${edit.background}`;

  return (
    <Card className="overflow-hidden">
      <PanelSection icon={<Crop className="h-3.5 w-3.5" />} title="Framing">
        <Segmented
          value={edit.fit}
          onChange={(fit) => onEdit({ fit })}
          options={[
            { value: "fit", label: "Fit" },
            { value: "fill", label: "Fill" },
          ]}
        />
        <p className="-mt-2 text-xs text-muted-foreground">
          {edit.fit === "fit" ? "Shows the whole image inside the icon." : "Covers the whole icon; edges may be cropped."}
        </p>
        <Slider label="Zoom" min={0.5} max={2} step={0.01} value={edit.zoom} display={`${Math.round(edit.zoom * 100)}%`} onChange={(zoom) => onEdit({ zoom })} />
      </PanelSection>

      <PanelSection icon={<Scaling className="h-3.5 w-3.5" />} title="Spacing & shape">
        <Slider label="Padding" min={0} max={0.3} step={0.01} value={edit.padding} display={`${Math.round(edit.padding * 100)}%`} onChange={(padding) => onEdit({ padding })} />
        <Slider label="Corner radius" min={0} max={0.5} step={0.01} value={edit.radius} display={`${Math.round(edit.radius * 100)}%`} onChange={(radius) => onEdit({ radius })} />
      </PanelSection>

      <PanelSection icon={<PaintBucket className="h-3.5 w-3.5" />} title="Background">
        <div className="flex flex-wrap items-center gap-2">
          {SWATCHES.map((s) => (
            <button
              key={s.name}
              title={s.name}
              aria-label={`${s.name} background`}
              onClick={() => onEdit({ background: s.color })}
              className={cx(
                "h-8 w-8 rounded-lg border transition",
                edit.background === s.color ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "border-border hover:border-muted-foreground",
                !s.color && checker,
              )}
              style={s.color ? { background: s.color } : undefined}
            />
          ))}
          <label
            title="Custom colour"
            className={cx(
              "relative h-8 w-8 cursor-pointer overflow-hidden rounded-lg border border-border",
              !named && "ring-2 ring-primary ring-offset-2 ring-offset-background",
            )}
            style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }}
          >
            <input
              type="color"
              value={customBg}
              onChange={(e) => onEdit({ background: e.target.value.toUpperCase() })}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          Selected: <span className="font-medium text-foreground">{bgLabel}</span>
        </p>
      </PanelSection>

      <PanelSection icon={<Droplet className="h-3.5 w-3.5" />} title="Tint">
        <div className="flex items-center justify-between">
          <Toggle checked={!!edit.tint} onChange={(on) => onEdit({ tint: on ? "#111827" : null })} label="Monochrome" />
          {edit.tint && (
            <input
              type="color"
              value={edit.tint}
              onChange={(e) => onEdit({ tint: e.target.value.toUpperCase() })}
              className="h-8 w-10 cursor-pointer rounded border border-border"
              aria-label="Tint colour"
            />
          )}
        </div>
        {presets.length > 0 && (
          <div className="rounded-xl bg-surface p-3">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Colour per placement</div>
            <ul className="space-y-1.5 text-xs">
              {presets.map((p) => {
                const t = tintFor(p, edit);
                return (
                  <li key={p.id} className="flex items-start gap-2">
                    <span className="mt-px">
                      <Swatch color={t.color} />
                    </span>
                    <span className="shrink-0 text-foreground">{p.name}</span>
                    <span className={cx("ml-auto text-right", t.locked ? "text-muted-foreground" : "font-medium text-foreground")}>
                      {t.locked && "🔒 "}
                      {t.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </PanelSection>
    </Card>
  );
}
