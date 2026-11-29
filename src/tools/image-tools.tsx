"use client";

import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { ImageJob, OutMime } from "@/lib/image/types";
import { cn } from "@/lib/utils";

/** Settings panel + recipe for each tool that uses the shared ToolShell. */
export interface ImageToolConfig<O> {
  defaults: O;
  Options: (p: { value: O; onChange: (v: O) => void }) => ReactNode;
  job: (o: O) => ImageJob;
  /** Added to output file names, e.g. "-compressed". */
  suffix?: string;
  /** Keep the original when re-encoding didn't make it smaller (compress). */
  keepIfLarger?: boolean;
  /** Button verb, e.g. "Compress" → "Compress 3 images". */
  action: string;
  /** Show the hidden metadata found in each file before processing. */
  scanMetadata?: boolean;
}

export function Section({ title, hint, children, aside }: { title: string; hint?: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-border px-5 py-4 first:border-t-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold">{title}</h3>
          {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Value({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs tabular-nums">{children}</span>;
}

function QualitySlider({ value, onChange, label = "Quality" }: { value: number; onChange: (v: number) => void; label?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <Value>{Math.round(value * 100)}%</Value>
      </div>
      <Slider aria-label={label} min={10} max={100} step={1} value={[Math.round(value * 100)]} onValueChange={([v]) => onChange(v / 100)} />
    </div>
  );
}

function SwitchRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex flex-col gap-0.5">
        <Label htmlFor={id}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  unit,
  disabled,
  min = 1,
}: {
  id: string;
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  unit?: string;
  disabled?: boolean;
  min?: number;
}) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          disabled={disabled}
          value={value ?? ""}
          placeholder="Auto"
          onChange={(e) => onChange(e.target.value === "" ? null : Math.max(min, Number(e.target.value)))}
        />
        {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}

function RadioCards<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { value: T; label: string; hint: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" className="flex flex-col gap-2">
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition",
            value === o.value ? "border-primary bg-accent" : "border-border hover:border-muted-foreground",
          )}
        >
          <input
            type="radio"
            name={name}
            className="mt-0.5 size-4 accent-[var(--primary)]"
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">{o.label}</span>
            <span className="text-xs text-muted-foreground">{o.hint}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

const FORMAT_OPTIONS: { value: OutMime | "same"; label: string }[] = [
  { value: "same", label: "Same" },
  { value: "image/jpeg", label: "JPG" },
  { value: "image/webp", label: "WebP" },
  { value: "image/png", label: "PNG" },
];

// ---------- Compress ----------
type Level = "recommended" | "strong" | "light" | "custom";
interface CompressOpts {
  level: Level;
  quality: number;
  target: boolean;
  targetKB: number;
  format: OutMime | "same";
}
const LEVELS: Record<Exclude<Level, "custom">, { quality: number; colors: number }> = {
  recommended: { quality: 0.8, colors: 256 },
  strong: { quality: 0.6, colors: 96 },
  light: { quality: 0.92, colors: 0 },
};

const compress: ImageToolConfig<CompressOpts> = {
  defaults: { level: "recommended", quality: 0.8, target: false, targetKB: 200, format: "same" },
  action: "Compress",
  suffix: "-compressed",
  keepIfLarger: true,
  job: (o) => {
    const colors = o.level === "custom" ? (o.quality >= 0.9 ? 0 : Math.round(32 + o.quality * 224)) : LEVELS[o.level].colors;
    return { format: o.format, quality: o.quality, targetKB: o.target ? o.targetKB : null, pngColors: colors };
  },
  Options: ({ value: o, onChange }) => (
    <>
      <Section title="Compression level">
        <RadioCards<Level>
          name="level"
          value={o.level}
          onChange={(level) => onChange({ ...o, level, quality: level === "custom" ? o.quality : LEVELS[level].quality })}
          options={[
            { value: "recommended", label: "Recommended", hint: "Good balance. Usually 50–70% smaller." },
            { value: "strong", label: "Strong", hint: "Smallest files, with slight quality loss." },
            { value: "light", label: "Light", hint: "Best quality. PNGs stay lossless." },
          ]}
        />
        <QualitySlider value={o.quality} onChange={(quality) => onChange({ ...o, quality, level: "custom" })} />
      </Section>
      <Section title="Target file size" hint="Lower the quality until each file fits.">
        <SwitchRow id="target" label="Use a target size" checked={o.target} onChange={(target) => onChange({ ...o, target })} />
        <NumberField id="targetKB" label="Max size per image" unit="KB" disabled={!o.target} value={o.targetKB} onChange={(v) => onChange({ ...o, targetKB: v ?? 200 })} />
      </Section>
      <Section title="Output format" hint="Same keeps each file's format. WebP is usually the smallest.">
        <Segmented label="Output format" value={o.format} options={FORMAT_OPTIONS} onChange={(format) => onChange({ ...o, format })} />
      </Section>
    </>
  ),
};

// ---------- Resize ----------
interface ResizeOpts {
  mode: "pixels" | "percent";
  width: number | null;
  height: number | null;
  percent: number;
  keepRatio: boolean;
  allowUpscale: boolean;
}
const resize: ImageToolConfig<ResizeOpts> = {
  defaults: { mode: "pixels", width: 1200, height: null, percent: 50, keepRatio: true, allowUpscale: false },
  action: "Resize",
  suffix: "-resized",
  job: (o) => ({
    format: "same",
    quality: 0.92,
    resize:
      o.mode === "percent"
        ? { percent: o.percent, keepRatio: true, allowUpscale: true }
        : { width: o.width, height: o.height, keepRatio: o.keepRatio, allowUpscale: o.allowUpscale },
  }),
  Options: ({ value: o, onChange }) => (
    <>
      <Section title="Resize by">
        <Segmented
          label="Resize by"
          value={o.mode}
          options={[
            { value: "pixels", label: "Pixels" },
            { value: "percent", label: "Percentage" },
          ]}
          onChange={(mode) => onChange({ ...o, mode })}
        />
        {o.mode === "pixels" ? (
          <>
            <div className="flex gap-3">
              <NumberField id="w" label="Width" unit="px" value={o.width} onChange={(width) => onChange({ ...o, width })} />
              <NumberField id="h" label="Height" unit="px" value={o.height} onChange={(height) => onChange({ ...o, height })} />
            </div>
            <p className="text-xs text-muted-foreground">Leave one empty to scale by the other.</p>
            <SwitchRow
              id="ratio"
              label="Keep aspect ratio"
              hint="Fit inside the size without stretching"
              checked={o.keepRatio}
              onChange={(keepRatio) => onChange({ ...o, keepRatio })}
            />
            <SwitchRow id="up" label="Allow enlarging" hint="Small images can look soft" checked={o.allowUpscale} onChange={(allowUpscale) => onChange({ ...o, allowUpscale })} />
          </>
        ) : (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Scale</span>
              <Value>{o.percent}%</Value>
            </div>
            <Slider aria-label="Scale" min={5} max={200} step={1} value={[o.percent]} onValueChange={([percent]) => onChange({ ...o, percent })} />
            <div className="flex gap-2">
              {[25, 50, 75, 150].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChange({ ...o, percent: p })}
                  className={cn(
                    "h-8 flex-1 rounded-md border text-xs font-medium",
                    o.percent === p ? "border-primary bg-accent text-accent-foreground" : "border-border hover:bg-muted",
                  )}
                >
                  {p}%
                </button>
              ))}
            </div>
          </>
        )}
      </Section>
    </>
  ),
};

// ---------- Crop ----------
interface CropOpts {
  ratio: string;
  anchor: [number, number];
}
const RATIOS = ["1:1", "4:5", "3:4", "2:3", "9:16", "16:9", "4:3", "3:2"];
const crop: ImageToolConfig<CropOpts> = {
  defaults: { ratio: "1:1", anchor: [0.5, 0.5] },
  action: "Crop",
  suffix: "-cropped",
  job: (o) => {
    const [a, b] = o.ratio.split(":").map(Number);
    return { format: "same", quality: 0.92, crop: { ratio: a / b, anchorX: o.anchor[0], anchorY: o.anchor[1] } };
  },
  Options: ({ value: o, onChange }) => (
    <>
      <Section title="Aspect ratio">
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Aspect ratio">
          {RATIOS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={o.ratio === r}
              onClick={() => onChange({ ...o, ratio: r })}
              className={cn(
                "h-9 rounded-md border text-sm font-medium tabular-nums",
                o.ratio === r ? "border-primary bg-accent text-accent-foreground" : "border-border hover:bg-muted",
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Keep this part" hint="Which part of the image stays when the sides are cut.">
        <div className="grid w-36 grid-cols-3 gap-1.5" role="group" aria-label="Part to keep">
          {[0, 0.5, 1].flatMap((y) =>
            [0, 0.5, 1].map((x) => {
              const on = o.anchor[0] === x && o.anchor[1] === y;
              const name = `${y === 0 ? "top" : y === 1 ? "bottom" : "middle"} ${x === 0 ? "left" : x === 1 ? "right" : "centre"}`;
              return (
                <button
                  key={`${x}-${y}`}
                  type="button"
                  aria-label={name}
                  aria-pressed={on}
                  onClick={() => onChange({ ...o, anchor: [x, y] })}
                  className={cn("size-11 rounded-md border", on ? "border-primary bg-primary shadow-[0_0_14px_var(--glow)]" : "border-border bg-muted hover:bg-border")}
                />
              );
            }),
          )}
        </div>
      </Section>
    </>
  ),
};

// ---------- Convert ----------
interface JpgOpts {
  quality: number;
  background: string;
}
const toJpg: ImageToolConfig<JpgOpts> = {
  defaults: { quality: 0.9, background: "#FFFFFF" },
  action: "Convert",
  job: (o) => ({ format: "image/jpeg", quality: o.quality, background: o.background }),
  Options: ({ value: o, onChange }) => (
    <>
      <Section title="JPG quality">
        <QualitySlider value={o.quality} onChange={(quality) => onChange({ ...o, quality })} />
      </Section>
      <Section title="Background" hint="JPG can't be transparent, so transparent areas get this colour.">
        <div className="flex items-center gap-3">
          <input
            type="color"
            aria-label="Background colour"
            value={o.background.toLowerCase()}
            onChange={(e) => onChange({ ...o, background: e.target.value.toUpperCase() })}
            className="size-10 cursor-pointer rounded-md border border-border bg-transparent"
          />
          <span className="font-mono text-sm">{o.background}</span>
        </div>
      </Section>
    </>
  ),
};

const toPng: ImageToolConfig<Record<string, never>> = {
  defaults: {},
  action: "Convert",
  job: () => ({ format: "image/png", quality: 1 }),
  Options: () => (
    <Section title="Nothing to set" hint="PNG is lossless and keeps transparency. Use Compress image afterwards to make it smaller." />
  ),
};

const toWebp: ImageToolConfig<{ quality: number }> = {
  defaults: { quality: 0.85 },
  action: "Convert",
  job: (o) => ({ format: "image/webp", quality: o.quality }),
  Options: ({ value: o, onChange }) => (
    <Section title="WebP quality" hint="85% looks the same as the original for most photos.">
      <QualitySlider value={o.quality} onChange={(quality) => onChange({ quality })} />
    </Section>
  ),
};

interface SvgOpts {
  mode: "scale" | "width";
  scale: number;
  width: number | null;
}
const svgToPng: ImageToolConfig<SvgOpts> = {
  defaults: { mode: "scale", scale: 2, width: 1024 },
  action: "Convert",
  job: (o) => ({
    format: "image/png",
    quality: 1,
    resize: o.mode === "scale" ? { percent: o.scale * 100, keepRatio: true, allowUpscale: true } : { width: o.width, keepRatio: true, allowUpscale: true },
  }),
  Options: ({ value: o, onChange }) => (
    <Section title="Output size">
      <Segmented
        label="Size mode"
        value={o.mode}
        options={[
          { value: "scale", label: "Scale" },
          { value: "width", label: "Exact width" },
        ]}
        onChange={(mode) => onChange({ ...o, mode })}
      />
      {o.mode === "scale" ? (
        <Segmented
          label="Scale"
          value={String(o.scale)}
          options={["1", "2", "3", "4"].map((s) => ({ value: s, label: `${s}x` }))}
          onChange={(s) => onChange({ ...o, scale: Number(s) })}
        />
      ) : (
        <NumberField id="svgw" label="Width" unit="px" value={o.width} onChange={(width) => onChange({ ...o, width })} />
      )}
    </Section>
  ),
};

// ---------- Rotate ----------
interface RotateOpts {
  rotate: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
}
const rotate: ImageToolConfig<RotateOpts> = {
  defaults: { rotate: 90, flipH: false, flipV: false },
  action: "Rotate",
  suffix: "-rotated",
  job: (o) => ({ format: "same", quality: 0.95, rotate: o.rotate, flipH: o.flipH, flipV: o.flipV }),
  Options: ({ value: o, onChange }) => (
    <>
      <Section title="Rotate">
        <Segmented
          label="Rotation"
          value={String(o.rotate)}
          options={[
            { value: "0", label: "None" },
            { value: "90", label: "90° right" },
            { value: "180", label: "180°" },
            { value: "270", label: "90° left" },
          ]}
          onChange={(v) => onChange({ ...o, rotate: Number(v) as RotateOpts["rotate"] })}
        />
      </Section>
      <Section title="Flip">
        <SwitchRow id="fh" label="Flip horizontally" hint="Mirror left and right" checked={o.flipH} onChange={(flipH) => onChange({ ...o, flipH })} />
        <SwitchRow id="fv" label="Flip vertically" hint="Mirror top and bottom" checked={o.flipV} onChange={(flipV) => onChange({ ...o, flipV })} />
      </Section>
    </>
  ),
};

// ---------- Remove metadata ----------
const removeMetadata: ImageToolConfig<Record<string, never>> = {
  defaults: {},
  action: "Remove metadata from",
  suffix: "-clean",
  scanMetadata: true,
  job: () => ({ format: "same", quality: 0.95 }),
  Options: () => (
    <Section
      title="What gets removed"
      hint="GPS location, camera and lens, date and time, software, comments and all other EXIF, XMP and IPTC data. Rotation is applied to the pixels first, so photos stay upright."
    />
  ),
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const IMAGE_TOOLS: Record<string, ImageToolConfig<any>> = {
  "compress-image": compress,
  "resize-image": resize,
  "crop-image": crop,
  "convert-to-jpg": toJpg,
  "convert-to-png": toPng,
  "convert-to-webp": toWebp,
  "svg-to-png": svgToPng,
  "rotate-image": rotate,
  "remove-metadata": removeMetadata,
};
