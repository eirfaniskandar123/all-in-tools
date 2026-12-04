import postcss from "postcss";
import { describe, expect, it } from "vitest";
import { PAGINATION } from "./components/navigation";
import { TABLE } from "./components/display-more";
import { readSettings, uiCss } from "./css";
import { DEFAULT_UI, cleanSettings } from "./settings";
import { dataTablesSize } from "./tables";
import { RELEASES, UI_VERSION } from "./versions";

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
  it("came with version 5", () => {
    expect(UI_VERSION).toBeGreaterThanOrEqual(5);
    expect(RELEASES.find((r) => r.level === 5)).toMatchObject({ title: "Tables on phones, and DataTables" });
  });

  it("ui.css has the phone layouts and DataTables, outside any layer", () => {
    const all = rules(uiCss(DEFAULT_UI));
    const modes = all.filter((r) => r.selector.includes("[data-ui-mobile"));
    const dt = all.filter((r) => r.selector.includes(".ui-datatables"));
    expect(modes.length).toBeGreaterThan(15);
    expect(dt.length).toBeGreaterThan(25);
    for (const r of [...modes, ...dt]) expect(r.parents.some((p) => p.startsWith("@layer")), r.selector).toBe(false);
    // The cards go by the table's own width.
    expect(modes.some((r) => r.parents.includes("@container ui-table (max-width: 40rem)"))).toBe(true);
  });

  it("DataTables is only styled inside .ui-datatables, so adding ui.css never changes a DataTables page by itself", () => {
    const dt = rules(uiCss(DEFAULT_UI)).filter((r) => /dataTable|\.dt-|dtr-|paginate|\.page-link/.test(r.selector));
    expect(dt.length).toBeGreaterThan(25);
    for (const r of dt) for (const sel of r.selectors) expect(sel.trim(), r.selector).toMatch(/^(:is\()?\.ui-datatables[ )]/);
  });

  it("the DataTables look can be left out, files from before it get it, and its size estimate is right", () => {
    const off = cleanSettings({ ...DEFAULT_UI, datatables: false });
    expect(uiCss(off)).not.toContain(".ui-datatables");
    // The phone layouts stay: they aren't DataTables.
    expect(uiCss(off)).toContain("[data-ui-mobile");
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

});
