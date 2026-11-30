"use client";

import { RotateCcw, Upload, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { FONTS, NEUTRALS, toHex, type FontId, type NeutralId } from "@/lib/theme-studio/palette";
import { BOOTSTRAP_COLORS, LOOKS, LOOK_PRESETS, MOTIONS, PRESETS, RESERVED_COLOR_NAMES, isTemplate, radii, type DensityId, type LookId, type MotionId, type Preset, type ShadowId } from "@/lib/theme-studio/kit/model";
import { cn } from "@/lib/utils";
import { TemplateBox } from "./TemplateBox";
import { normalise, plainState, readFontFiles, setBrand, applyTemplate, useStudio } from "./studio";

const BRANDS = [
  { label: "Violet", hex: "#7c3aed" },
  { label: "Indigo", hex: "#4f46e5" },
  { label: "Blue", hex: "#2563eb" },
  { label: "Teal", hex: "#0d9488" },
  { label: "Green", hex: "#16a34a" },
  { label: "Amber", hex: "#d97706" },
  { label: "Rose", hex: "#e11d48" },
  { label: "Slate", hex: "#475569" },
];

export function Group({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-border px-5 py-4 first:border-t-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-sm font-semibold">{title}</h2>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

/** Like Segmented, but wraps and only shows the "Template's" option when a template is loaded. */
function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; hidden?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
      {options
        .filter((o) => !o.hidden)
        .map((o) => (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-8 flex-1 whitespace-nowrap rounded-md px-2.5 text-[13px] font-medium transition",
              value === o.value ? "bg-card text-foreground shadow-[0_0_0_1px_var(--border),0_4px_14px_-6px_var(--glow)]" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        ))}
    </div>
  );
}

const Label = ({ children, id }: { children: ReactNode; id?: string }) => (
  <span id={id} className="text-xs font-medium text-muted-foreground">
    {children}
  </span>
);

function Slider({ label, value, onChange, max = 24, disabled, suffix }: { label: string; value: number; onChange: (n: number) => void; max?: number; disabled?: boolean; suffix?: string }) {
  return (
    <div className={cn("flex items-center gap-3", disabled && "opacity-50")}>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-w-0 flex-1 accent-[var(--primary)]"
      />
      <output className="w-11 text-right font-mono text-xs text-muted-foreground tabular-nums">{suffix ?? `${value}px`}</output>
    </div>
  );
}

export function StyleSettings() {
  const { theme, setTheme, setKit, fonts, setFonts, setTemplate } = useStudio();
  const k = theme.kit;
  const tpl = isTemplate(theme);
  const other = k.project === "other" && !tpl;
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#0ea5e9");
  const [addHint, setAddHint] = useState("A new colour gets its own button, text, background, badge and alert classes.");
  const [fontNote, setFontNote] = useState("");
  const R = radii(k);

  const brand = (hex: string) => setTheme((t) => setBrand(t, hex));
  const primary = k.palette[0];

  const addColour = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim().toLowerCase().replace(/\s+/g, "-");
    if (!/^[a-z][a-z0-9-]{0,30}$/.test(name)) return setAddHint("Use letters, numbers and dashes, starting with a letter. For example: brand-2.");
    if (RESERVED_COLOR_NAMES.includes(name)) return setAddHint(`Bootstrap already uses "${name}" for something else. Pick another name.`);
    if (k.palette.some((c) => c.name === name)) return setAddHint(`There is already a colour called ${name}.`);
    setKit({ palette: [...k.palette, { name, hex: newColor, def: null, custom: true }] });
    setNewName("");
    setAddHint(`Added. Use btn-${name}, text-${name}, bg-${name}, text-bg-${name} and alert-${name}.`);
  };

  const onFonts = async (list: FileList | null) => {
    if (!list?.length) return;
    const { family, faces, skipped } = await readFontFiles([...list]);
    if (!faces.length) return setFontNote(`${skipped.join(", ")}: use .woff2, .woff, .ttf or .otf files under 5 MB.`);
    setFonts(new Map(faces.map((f) => [f.file, f.data])));
    setKit({ fontSource: "upload", customFont: { family, faces: faces.map(({ file, weight, style }) => ({ file, weight, style })) } });
    setFontNote(skipped.length ? `Skipped ${skipped.join(", ")}: not a font file.` : "");
  };

  const fontOptions: { value: string; label: string }[] = [];
  if (k.customFont) fontOptions.push({ value: "upload", label: `${k.customFont.family} · yours` });
  if (tpl && k.tpl!.font) fontOptions.push({ value: "template", label: `${k.tpl!.font.name} · template` });
  for (const id of ["figtree", "nunito", "inter", "geist", "system"] as FontId[]) fontOptions.push({ value: id, label: FONTS[id].label });
  const fontValue = k.fontSource === "builtin" ? theme.font : k.fontSource;
  const lostFonts = k.fontSource === "upload" && k.customFont ? k.customFont.faces.filter((f) => !fonts.has(f.file)).length : 0;

  return (
    <div className="flex flex-col">
      {!other && (
        <Group title="Start from">
          <Segmented
            label="Start from"
            value={k.base}
            options={[
              { value: "plain", label: "Plain Bootstrap" },
              { value: "template", label: "My Bootstrap template" },
            ]}
            onChange={(v) => {
              if (v === k.base) return;
              if (v === "plain") {
                setTemplate(null, "");
                setTheme((t) => plainState(t));
              } else setTheme((t) => (t.kit.tpl ? applyTemplate({ ...t, kit: { ...t.kit, base: "template" } }, t.kit.tpl) : { ...t, kit: { ...t.kit, base: "template" } }));
            }}
          />
          <p className="text-xs text-muted-foreground">Using an admin template you bought or downloaded? Choose My Bootstrap template.</p>
          {k.base === "template" && <TemplateBox />}
        </Group>
      )}

      <Group title="Theme">
        <Input aria-label="Theme name" value={theme.name} onChange={(e) => setTheme((t) => ({ ...t, name: e.target.value }))} />
      </Group>

      {!other && (
        <Group title="Look and feel" hint="Beyond colours: depth, focus and motion">
          <Label>Look</Label>
          <Choice<LookId>
            label="Look"
            value={k.look}
            onChange={(look) => setKit({ look, ...(tpl ? {} : LOOK_PRESETS[look]) })}
            options={(Object.keys(LOOKS) as LookId[]).map((id) => ({ value: id, label: LOOKS[id].label }))}
          />
          <p className="text-xs text-muted-foreground">
            {LOOKS[k.look].desc}
            {!tpl && " Picking a look also sets corners, borders, shadows and heading weight. You can still change them below."}
          </p>
          <Label>Motion</Label>
          <Choice<MotionId> label="Motion" value={k.motion} onChange={(motion) => setKit({ motion })} options={(Object.keys(MOTIONS) as MotionId[]).map((id) => ({ value: id, label: MOTIONS[id].label }))} />
          <p className="text-xs text-muted-foreground">{MOTIONS[k.motion].desc}</p>
          {k.motion !== "off" && (
            <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-surface p-3">
              {(
                [
                  ["motionPress", "Press effect on buttons", "Buttons sink a little when clicked"],
                  ["motionLift", "Lift clickable cards", "Cards that are links rise on hover"],
                  ["motionAnimate", "Animate pop-ups and messages", "Pop-ups, menus, alerts and toasts"],
                ] as const
              ).map(([key, label, hint]) => (
                <label key={key} className="flex items-center justify-between gap-3 text-sm">
                  <span>
                    {label}
                    <span className="block text-xs text-muted-foreground">{hint}</span>
                  </span>
                  <Switch checked={k[key]} onCheckedChange={(on) => setKit({ [key]: on })} aria-label={label} />
                </label>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground">People who turn motion off on their device only get quick fades. Try it with Reduce motion above the preview.</p>
        </Group>
      )}

      <Group title="Colours" hint={other ? undefined : "Change any of them, or add your own"}>
        <Label>Main colour (primary)</Label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Main colour presets">
          {BRANDS.map((b) => (
            <button
              key={b.hex}
              type="button"
              aria-label={b.label}
              aria-pressed={theme.brand === b.hex}
              onClick={() => {
                brand(b.hex);
                setHexDraft(null);
              }}
              className={cn(
                "size-8 rounded-full border-2 border-card ring-1 ring-border transition-[transform,box-shadow] duration-200 ease-smooth hover:scale-110 active:scale-95",
                theme.brand === b.hex && "ring-2 ring-primary shadow-[0_0_14px_var(--glow)]",
              )}
              style={{ background: b.hex }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input type="color" aria-label="Pick the main colour" value={theme.brand} onChange={(e) => brand(e.target.value)} className="size-10 shrink-0 cursor-pointer rounded-md border border-border bg-transparent" />
          <Input
            aria-label="Brand colour code"
            value={hexDraft ?? theme.brand}
            className="font-mono"
            onChange={(e) => {
              setHexDraft(e.target.value);
              const hex = toHex(e.target.value);
              if (hex) brand(hex);
            }}
            onBlur={() => setHexDraft(null)}
          />
          {primary.def && primary.hex !== primary.def && (
            <Button variant="ghost" size="sm" onClick={() => brand(primary.def!)} title="Back to the template's colour">
              <RotateCcw /> Reset
            </Button>
          )}
        </div>

        {!other && (
          <>
            <Label>Other colours</Label>
            <ul className="grid grid-cols-2 gap-1.5">
              {k.palette.slice(1).map((c, i) => (
                <li key={c.name} className="flex min-w-0 items-center gap-1 rounded-lg border border-border bg-surface pr-1 transition-colors focus-within:border-primary/60 hover:border-primary/60">
                  {/* The whole tile opens the colour picker, not only the square. */}
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-1 pl-1.5">
                    <input
                      type="color"
                      value={c.hex}
                      aria-label={`${c.name} colour`}
                      onChange={(e) => setKit({ palette: k.palette.map((p, j) => (j === i + 1 ? { ...p, hex: e.target.value } : p)) })}
                      className="size-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="min-w-0 flex-1 truncate text-[13px]">
                      {c.name}
                      {c.custom && <span className="ml-1.5 text-[11px] text-primary">yours</span>}
                    </span>
                  </label>
                  {c.def && c.hex !== c.def && (
                    <button type="button" aria-label={`Reset ${c.name}`} title={tpl ? "Back to the template's colour" : "Back to Bootstrap's colour"} onClick={() => setKit({ palette: k.palette.map((p, j) => (j === i + 1 ? { ...p, hex: p.def! } : p)) })} className="grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground">
                      <RotateCcw className="size-3.5" />
                    </button>
                  )}
                  {/* Bootstrap's own 8 colours are needed by its components, so only the others can go. */}
                  {!(c.name in BOOTSTRAP_COLORS) && (
                    <button
                      type="button"
                      aria-label={`Remove ${c.name}`}
                      title={c.custom ? `Remove ${c.name}` : `Remove ${c.name} from your theme. Your template keeps its own ${c.name}.`}
                      onClick={() => setKit({ palette: k.palette.filter((_, j) => j !== i + 1) })}
                      className="grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <form className="flex items-center gap-2" onSubmit={addColour}>
              <input type="color" aria-label="New colour" value={newColor} onChange={(e) => setNewColor(e.target.value)} className="size-9 shrink-0 cursor-pointer rounded-md border border-border bg-transparent" />
              <Input aria-label="New colour name" placeholder="Name, e.g. brand-2" value={newName} onChange={(e) => setNewName(e.target.value)} autoComplete="off" spellCheck={false} />
              <Button type="submit" variant="outline" size="sm">
                Add colour
              </Button>
            </form>
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {addHint}
            </p>
          </>
        )}
      </Group>

      {!tpl && (
        <Group title="Neutral greys" hint="Page backgrounds, borders and text">
          <Segmented<NeutralId> label="Neutral greys" value={theme.neutral} options={(Object.keys(NEUTRALS) as NeutralId[]).map((id) => ({ value: id, label: NEUTRALS[id].label }))} onChange={(neutral) => setTheme((t) => ({ ...t, neutral }))} />
        </Group>
      )}

      <Group title="Corners" hint={`Buttons ${R.buttonPill ? "pill" : `${R.button}px`} · Fields ${R.input}px · Cards ${R.card}px`}>
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Corner style">
          {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={!k.perPart && k.preset === p}
              onClick={() => setKit({ preset: p, radius: PRESETS[p], perPart: false })}
              className={cn(
                "flex flex-col items-center gap-2 rounded-lg border px-1 pb-2 pt-2.5 text-xs font-medium transition-colors",
                !k.perPart && k.preset === p ? "border-primary bg-accent text-foreground" : "border-border bg-surface text-muted-foreground hover:text-foreground",
              )}
            >
              <i aria-hidden="true" className="block h-5 w-9 border-2 border-current" style={{ borderRadius: p === "pill" ? 999 : PRESETS[p] + 1 }} />
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
        <Slider
          label="Corner size in pixels"
          value={k.radius}
          max={20}
          disabled={k.perPart}
          onChange={(n) => setKit({ radius: n, preset: (Object.keys(PRESETS) as Preset[]).find((p) => p !== "pill" && PRESETS[p as keyof typeof PRESETS] === n) ?? "custom" })}
        />
        {!other && (
          <>
            <label className="flex items-center justify-between gap-3 text-sm">
              Set each part separately
              <Switch
                checked={k.perPart}
                onCheckedChange={(on) => setKit(on ? { perPart: true, parts: { button: R.button, input: R.input, card: R.card, badge: R.badge }, pills: { button: R.buttonPill, badge: R.badgePill } } : { perPart: false })}
                aria-label="Set each part separately"
              />
            </label>
            {k.perPart && (
              <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3">
                {(["button", "input", "card", "badge"] as const).map((part) => {
                  const pillable = part === "button" || part === "badge";
                  const pill = pillable && k.pills[part];
                  const label = { button: "Buttons", input: "Fields", card: "Cards", badge: "Badges" }[part];
                  return (
                    <div key={part} className="grid grid-cols-[58px_minmax(0,1fr)_auto] items-center gap-2">
                      <span className="text-xs font-medium">{label}</span>
                      <Slider label={`${label} corner size`} value={k.parts[part]} disabled={pill} suffix={pill ? "pill" : undefined} onChange={(n) => setKit({ parts: { ...k.parts, [part]: n } })} />
                      {pillable ? (
                        <label className="flex items-center gap-1 text-xs text-muted-foreground">
                          <input type="checkbox" checked={pill} onChange={(e) => setKit({ pills: { ...k.pills, [part]: e.target.checked } })} className="accent-[var(--primary)]" /> Pill
                        </label>
                      ) : (
                        <span />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </Group>

      {!other && (
        <>
          <Group title="Borders and shadows">
            <Label id="bw-label">Border width</Label>
            <Choice<number | "template">
              label="Border width"
              value={k.border}
              onChange={(border) => setKit({ border })}
              options={[
                { value: "template", label: "Template's", hidden: !tpl },
                { value: 1, label: "Thin · 1px" },
                { value: 2, label: "Thick · 2px" },
              ]}
            />
            <label className="flex items-center justify-between gap-3 text-sm">
              Outline around cards
              <Switch checked={k.cardOutline ?? (tpl ? (k.tpl!.cardBorder ?? 1) > 0 : true)} onCheckedChange={(cardOutline) => setKit({ cardOutline })} aria-label="Outline around cards" />
            </label>
            <Label>Shadow on cards and pop-ups</Label>
            <Choice<ShadowId>
              label="Shadow on cards and pop-ups"
              value={k.shadow}
              onChange={(shadow) => setKit({ shadow })}
              options={[
                { value: "template", label: "Template's", hidden: !tpl },
                { value: "none", label: "None" },
                { value: "subtle", label: "Subtle" },
                { value: "strong", label: "Strong" },
              ]}
            />
          </Group>

          <Group title="Spacing" hint="Padding inside buttons, fields and cards">
            <Choice<DensityId>
              label="Spacing"
              value={k.density}
              onChange={(density) => setKit({ density })}
              options={[
                { value: "template", label: "Template's", hidden: !tpl },
                { value: "compact", label: "Compact" },
                { value: "default", label: "Default" },
                { value: "comfortable", label: "Roomy" },
              ]}
            />
          </Group>
        </>
      )}

      <Group title="Text">
        <Label>Font</Label>
        <Choice<string>
          label="Font"
          value={fontValue}
          onChange={(v) => {
            if (v === "upload" || v === "template") setKit({ fontSource: v });
            else setTheme((t) => normalise({ ...t, font: v as FontId, kit: { ...t.kit, fontSource: "builtin" } }));
          }}
          options={fontOptions}
        />
        <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/60 focus-within:ring-2 focus-within:ring-ring">
          <Upload className="size-3.5" /> Upload your font
          <input type="file" accept=".woff2,.woff,.ttf,.otf" multiple className="sr-only" aria-label="Upload your font files" onChange={(e) => {
            void onFonts(e.target.files);
            e.target.value = "";
          }} />
        </label>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {fontNote ||
            (k.customFont
              ? `${k.customFont.family}: weights ${k.customFont.faces.map((f) => f.weight + (f.style === "italic" ? " italic" : "")).join(", ")}. The kit puts the files in public/fonts and adds the font rules for you.`
              : ".woff2 works best. Pick one file per weight, like Regular and Bold. Only use fonts you're allowed to use on a website.")}
        </p>
        {lostFonts > 0 && <p className="text-xs text-amber-600 dark:text-amber-300">Your font files aren&apos;t in this browser any more (they aren&apos;t saved). Upload them again to see them and include them in the kit.</p>}
        {!other && (
          <>
            <Label>Base text size</Label>
            <Choice<number> label="Base text size" value={k.size} onChange={(size) => setKit({ size })} options={[14, 15, 16].map((n) => ({ value: n, label: `${n}px` }))} />
            <Label>Heading weight</Label>
            <Choice<number>
              label="Heading weight"
              value={k.weight}
              onChange={(weight) => setKit({ weight })}
              options={[
                { value: 500, label: "Medium" },
                { value: 600, label: "Semibold" },
                { value: 700, label: "Bold" },
              ]}
            />
          </>
        )}
      </Group>
    </div>
  );
}
