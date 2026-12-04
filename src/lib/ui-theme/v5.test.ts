import { readFileSync } from "node:fs";
import { join } from "node:path";
import postcss from "postcss";
import { __unstable__loadDesignSystem } from "tailwindcss";
import { describe, expect, it } from "vitest";
import { PAGINATION } from "./components/navigation";
import { TABLE } from "./components/display-more";
import { readSettings, uiCss } from "./css";
import { DEFAULT_UI, cleanSettings } from "./settings";
import { dataTablesSize } from "./tables";
import { toTailwind } from "./tailwind";
import { RELEASES, UI_VERSION } from "./versions";

const loadStylesheet = async (id: string, base: string) => {
  const path = id === "tailwindcss" ? join(process.cwd(), "node_modules", "tailwindcss", "index.css") : join(base, id);
  return { path, base, content: readFileSync(path, "utf8") };
};
/** Every rule, with the at-rules it sits in. */
const rules = (css: string) => {
  const out: { selector: string; selectors: string[]; parents: string[]; decls: string[] }[] = [];
  postcss.parse(css).walkRules((r) => {
    const parents: string[] = [];
    for (let p = r.parent; p && p.type !== "root"; p = p.parent) if (p.type === "atrule") parents.push(`@${(p as postcss.AtRule).name} ${(p as postcss.AtRule).params}`);
    const decls: string[] = [];
    r.walkDecls((d) => void decls.push(`${d.prop}: ${d.value}${d.important ? " !important" : ""}`));
    out.push({ selector: r.selector, selectors: r.selectors, parents, decls });
  });
  return out;
};

describe("tables and DataTables (version 5)", () => {
  it("is version 5", () => {
    expect(UI_VERSION).toBe(5);
    expect(RELEASES[0]).toMatchObject({ v: 5, title: "Tables on phones, and DataTables" });
    for (const flavour of ["bootstrap", "tailwind"] as const) expect(uiCss(DEFAULT_UI, flavour).split("\n")[0]).toContain("· version 5 ·");
  });

  it("both files have the phone layouts and DataTables; in Tailwind they're outside the layers, so utilities on the table can't undo them", () => {
    for (const flavour of ["bootstrap", "tailwind"] as const) {
      const all = rules(uiCss(DEFAULT_UI, flavour));
      const modes = all.filter((r) => r.selector.includes("[data-ui-mobile"));
      const dt = all.filter((r) => r.selector.includes(".ui-datatables"));
      expect(modes.length, flavour).toBeGreaterThan(15);
      expect(dt.length, flavour).toBeGreaterThan(25);
      for (const r of [...modes, ...dt]) expect(r.parents.some((p) => p.startsWith("@layer")), `${flavour} ${r.selector}`).toBe(false);
      // The cards go by the table's own width.
      expect(modes.some((r) => r.parents.includes("@container ui-table (max-width: 40rem)"))).toBe(true);
    }
    // The rest of the table classes stay in the component layer with the other ui- classes.
    const compact = rules(uiCss(DEFAULT_UI, "tailwind")).find((r) => r.selector === ".ui-table-compact td")!;
    expect(compact.parents).toEqual(["@layer components"]);
  });

  it("DataTables is only styled inside .ui-datatables, so adding ui.css never changes a DataTables page by itself", () => {
    const dt = rules(uiCss(DEFAULT_UI)).filter((r) => /dataTable|\.dt-|dtr-|paginate|\.page-link/.test(r.selector));
    expect(dt.length).toBeGreaterThan(25);
    for (const r of dt) for (const sel of r.selectors) expect(sel.trim(), r.selector).toMatch(/^(:is\()?\.ui-datatables[ )]/);
  });

  it("the DataTables look can be left out, files from before it get it, and its size estimate is right", () => {
    const off = cleanSettings({ ...DEFAULT_UI, datatables: false });
    for (const flavour of ["bootstrap", "tailwind"] as const) {
      expect(uiCss(off, flavour)).not.toContain(".ui-datatables");
      // The phone layouts stay: they aren't DataTables.
      expect(uiCss(off, flavour)).toContain("[data-ui-mobile");
    }
    expect(readSettings(uiCss(off))?.datatables).toBe(false);
    expect(cleanSettings({ ...DEFAULT_UI, datatables: undefined }).datatables).toBe(true);
    const real = uiCss(DEFAULT_UI).length - uiCss(off).length;
    expect(Math.abs(dataTablesSize() - real) / real).toBeLessThan(0.05);
  });

  it("an old ui.css never shows the phone page count: it's hidden by its own style, which only version 5 overrides on phones", () => {
    const html = PAGINATION.examples[0].html;
    expect(html).toContain('<li class="ui-page-count" style="display: none">Page 2 of 10</li>');
    expect(PAGINATION.source).toContain('<li class="ui-page-count" style="display: none">Page {{ $paginator->currentPage() }} of {{ $paginator->lastPage() }}</li>');
    expect(uiCss(DEFAULT_UI)).toMatch(/@media \(max-width: 575\.98px\) \{[^@]*\.ui-page-count \{\n\s+display: inline-flex !important;/);
  });

  it("the Table keeps its old options and output, and adds mobile, priority, compact and height", () => {
    expect(TABLE.examples.slice(0, 2).map((e) => e.id)).toEqual(["basic", "empty"]);
    for (const e of TABLE.examples.slice(0, 2)) {
      expect(e.since).toBeUndefined();
      expect(e.html).not.toContain("data-ui-mobile");
    }
    expect(TABLE.source).toContain("@props(['headers' => [], 'empty' => null, 'hover' => false, 'striped' => false, 'compact' => false, 'mobile' => null, 'height' => null, 'priority' => []])");
    // Without the new options, nothing new is drawn around the table.
    expect(TABLE.source).toContain('@if ($mobile)\n<div data-ui-mobile="{{ $mobile }}">\n@endif');
    expect(TABLE.source).toContain("'ui-table-sticky' => $height");
    const mobile = TABLE.examples.filter((e) => e.since === 5).map((e) => e.id);
    expect(mobile).toEqual(["cards", "scroll", "columns", "compact"]);
    expect(TABLE.examples.find((e) => e.id === "cards")!.html).toContain('<td data-label="Customer">Aisyah Rahman</td>');
    expect(TABLE.examples.find((e) => e.id === "columns")!.html).toContain('<th scope="col" data-priority="2">Date</th>');
  });

  it("in Tailwind the new table classes become utilities that compile, and data-ui-mobile stays as it is", async () => {
    const tw = toTailwind(TABLE.examples.find((e) => e.id === "compact")!.html);
    expect(tw).toContain("border-separate");
    expect(tw).toContain("[&>thead>tr>th]:sticky");
    expect(tw).toContain("[&_td]:py-[calc(.4375rem*var(--ui-space))]");
    expect(tw).not.toMatch(/class="[^"]*\bui-table/);
    expect(toTailwind(TABLE.examples.find((e) => e.id === "cards")!.html)).toContain('<div data-ui-mobile="cards">');
    const css = uiCss(DEFAULT_UI, "tailwind");
    const ds = await __unstable__loadDesignSystem(`@import "tailwindcss";\n${css}`, { base: process.cwd(), loadStylesheet });
    const candidates = ["border-separate", "[&>thead>tr>th]:sticky", "[&>thead>tr>th]:z-2", "[&_td]:py-[calc(.4375rem*var(--ui-space))]", "[&_tbody_tr[aria-selected=true]]:bg-ui-primary/[.07]", "max-sm:hidden", "max-sm:inline-flex!"];
    ds.candidatesToCss(candidates).forEach((c, i) => expect(c, candidates[i]).toBeTruthy());
  });
});
