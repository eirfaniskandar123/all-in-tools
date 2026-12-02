import { readFileSync } from "node:fs";
import { join } from "node:path";
import { __unstable__loadDesignSystem } from "tailwindcss";
import { describe, expect, it } from "vitest";
import { UI_COMPONENTS } from "./components";
import { uiCss } from "./css";
import { DEFAULT_UI } from "./settings";
import { toTailwind } from "./tailwind";
import { NATIVE, NEEDS_BOOTSTRAP_JS } from "./tailwind-native";

const loadStylesheet = async (id: string, base: string) => {
  const path = id === "tailwindcss" ? join(process.cwd(), "node_modules", "tailwindcss", "index.css") : join(base, id);
  return { path, base, content: readFileSync(path, "utf8") };
};

/** Every example, as Tailwind HTML (hand-written native versions where Bootstrap's JavaScript was needed). */
const EXAMPLES = UI_COMPONENTS.flatMap((c) =>
  c.examples.map((e) => ({ name: `${c.id}/${e.id}`, html: NATIVE[`${c.id}/${e.id}`] ?? toTailwind(e.html), blade: NEEDS_BOOTSTRAP_JS.includes(c.id) ? "" : toTailwind(e.blade) })),
);
/** Tailwind marker classes with no CSS of their own. */
const MARKERS = new Set(["group", "peer"]);
const classesIn = (html: string) => [...html.matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean);

const BOOTSTRAP = /^(row|col(-(sm|md|lg|xl|xxl))?(-\d+)?|g-\d|d-\w+(-\w+)?|navbar.*|modal.*|dropdown.*|offcanvas.*|collapse|fade|show|active|visually-hidden|btn.*|card.*|form-.*|ms-auto|me-auto|align-items-.*|justify-content-.*|flex-grow-1|flex-shrink-0|text-end|h-100|w-100|container(-fluid)?|is-done|is-invalid)$/;

describe("Tailwind versions of the examples", () => {
  it("use no ui- classes, no Bootstrap classes and no Bootstrap JavaScript", () => {
    const left: string[] = [];
    for (const e of EXAMPLES) {
      for (const cls of classesIn(e.html)) if (/^([a-z0-9]+:)?ui-/.test(cls) || BOOTSTRAP.test(cls)) left.push(`${e.name}: ${cls}`);
      if (/data-bs-/.test(e.html)) left.push(`${e.name}: data-bs-`);
    }
    expect(left).toEqual([]);
  });

  it("every class compiles to CSS with the Tailwind ui.css", async () => {
    const ds = await __unstable__loadDesignSystem(`@import "tailwindcss";\n${uiCss(DEFAULT_UI, "tailwind")}`, { base: process.cwd(), loadStylesheet });
    const all = [...new Set(EXAMPLES.flatMap((e) => [...classesIn(e.html), ...classesIn(e.blade).filter((c) => !/[{}$]/.test(c))]))];
    const css = ds.candidatesToCss(all);
    const failed = all.filter((c, i) => !css[i] && !MARKERS.has(c));
    expect(failed).toEqual([]);
  });

  it("no element has two classes that set the same thing (which one wins depends on Tailwind's order)", async () => {
    const ds = await __unstable__loadDesignSystem(`@import "tailwindcss";\n${uiCss(DEFAULT_UI, "tailwind")}`, { base: process.cwd(), loadStylesheet });
    const props = new Map<string, string[]>();
    const propsOf = (cls: string) => {
      if (!props.has(cls)) {
        const css = (ds.candidatesToCss([cls])[0] ?? "").replace(/@property[^{]*\{[^}]*\}/g, "");
        props.set(cls, [...css.matchAll(/^\s*([a-z][a-z-]*)\s*:[^;{]*;/gm)].map((m) => m[1]));
      }
      return props.get(cls)!;
    };
    // The variant part of a class ("md:hover:" in md:hover:bg-x), ignoring colons inside [ ] and ( ).
    const variantOf = (cls: string) => {
      let depth = 0;
      let last = -1;
      for (let i = 0; i < cls.length; i++) {
        if ("[(".includes(cls[i])) depth++;
        else if ("])".includes(cls[i])) depth--;
        else if (cls[i] === ":" && depth === 0) last = i;
      }
      return cls.slice(0, last + 1);
    };
    // Pairs Tailwind is built for: duration-/ease- refine transition-, leading- refines text-,
    // translate-x/-y share one property, and before:/after: always set content.
    const base = (cls: string) => cls.slice(variantOf(cls).length);
    const designed = (a: string, b: string, p: string) =>
      p === "content" ||
      p === "translate" ||
      (["transition-duration", "transition-timing-function"].includes(p) && [a, b].some((c) => base(c).startsWith("transition"))) ||
      (p === "line-height" && [a, b].some((c) => base(c).startsWith("text-")) && [a, b].some((c) => base(c).startsWith("leading-")));
    const clashes: string[] = [];
    for (const e of EXAMPLES) {
      for (const m of e.html.matchAll(/\sclass="([^"]*)"/g)) {
        const list = m[1].split(/\s+/).filter((c) => c && !c.endsWith("!"));
        const seen = new Map<string, string>();
        for (const cls of list) {
          for (const p of new Set(propsOf(cls))) {
            const key = `${variantOf(cls)}${p}`;
            const other = seen.get(key);
            if (other && other !== cls && !designed(other, cls, p)) clashes.push(`${e.name}: ${other} / ${cls} (${key})`);
            seen.set(key, cls);
          }
        }
      }
    }
    expect([...new Set(clashes)]).toEqual([]);
  });
});
