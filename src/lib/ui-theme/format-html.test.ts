import { readFileSync } from "node:fs";
import postcss from "postcss";
import { describe, expect, it } from "vitest";
import { btnHtml } from "./components/button";
import { UI_COMPONENTS } from "./components";
import { uiCss } from "./css";
import { BOOTSTRAP_FLEX, UI_FLEX, formatHtml } from "./format-html";
import { DEFAULT_UI } from "./settings";
import { exampleSource } from "./tailwind-native";

/** Classes whose own rule makes them flex or grid. */
function flexClasses(css: string): Set<string> {
  const out = new Set<string>();
  postcss.parse(css).walkRules((r) => {
    if (r.parent?.type === "atrule" && /media|supports/.test((r.parent as postcss.AtRule).name)) return;
    let d = "";
    r.walkDecls("display", (x) => {
      d = x.value;
    });
    if (!/^(inline-)?(flex|grid)\b/.test(d)) return;
    for (const s of r.selectors) {
      const m = s.trim().match(/^\.([a-z][\w-]*)$/);
      if (m) out.add(m[1]);
    }
  });
  return out;
}

const allHtml = () =>
  UI_COMPONENTS.flatMap((c) => c.examples.flatMap((e) => (["bootstrap", "tailwind"] as const).map((fw) => ({ name: `${fw} ${c.id}/${e.id}`, html: exampleSource(c.id, e, fw, "html") }))));

describe("formatHtml", () => {
  it("knows exactly which ui.css classes are flex or grid, and Bootstrap's are real", () => {
    const ui = flexClasses(uiCss(DEFAULT_UI));
    expect([...ui].filter((c) => c.startsWith("ui-")).sort()).toEqual([...UI_FLEX].sort());
    const bs = flexClasses(readFileSync("public/vendor/bootstrap/bootstrap.min.css", "utf8"));
    expect(BOOTSTRAP_FLEX.filter((c) => !bs.has(c))).toEqual([]);
  });

  it("puts a button's icon and text on their own lines", () => {
    const html = btnHtml({ label: "Save order", icon: "check", size: "sm", sizeMd: "lg" });
    const out = formatHtml(html);
    expect(out.split("\n")[0]).toBe('<button type="button" class="ui-btn ui-btn-sm md:ui-btn-lg">');
    expect(out).toMatch(/\n {2}<svg class="ui-icon"[^\n]*>\n {4}<path [^\n]*\/>\n {2}<\/svg>\n {2}Save order\n<\/button>$/);
  });

  it("never adds a space inside text: a link in a sentence stays where it is", () => {
    const text = 'No account yet? <a href="/register">Sign up</a>, it takes a minute and is free for everyone who wants it.';
    // A long paragraph may put its text on its own line (the start and end of a block aren't drawn), but the sentence stays whole.
    expect(formatHtml(`<p class="ui-auth-foot">${text}</p>`)).toBe(`<p class="ui-auth-foot">
  ${text}
</p>`);
    expect(formatHtml(`<span>${text}</span>`)).toBe(`<span>${text}</span>`);
    // Two badges side by side with nothing between them stay touching.
    expect(formatHtml('<span class="x"><b>one</b><i>two</i></span>')).toBe('<span class="x"><b>one</b><i>two</i></span>');
    // Between blocks, and inside a flex row, a break is fine.
    expect(formatHtml('<div class="d-flex"><span>a</span><span>b</span></div><div>c</div>')).toBe('<div class="d-flex"><span>a</span><span>b</span></div>\n<div>c</div>');
    expect(formatHtml('<div><p>a</p><p>b</p></div>')).toBe("<div>\n  <p>a</p>\n  <p>b</p>\n</div>");
  });

  it("keeps pre, textarea and blank lines between sections", () => {
    const html = '<div class="ui-field"><textarea class="ui-input">  two\n  lines</textarea></div>\n\n<div class="ui-card"><p>x</p></div>';
    const out = formatHtml(html);
    expect(out).toContain("<textarea class=\"ui-input\">  two\n  lines</textarea>");
    expect(out).toContain("</div>\n\n<div");
  });

  it("every example: only whitespace changes, and formatting again changes nothing", () => {
    for (const { name, html } of allHtml()) {
      const out = formatHtml(html);
      expect(out.replace(/\s+/g, ""), name).toBe(html.replace(/\s+/g, ""));
      expect(formatHtml(out), name).toBe(out);
    }
  });

  it("every Bootstrap example has no line over 120 characters except long tags and text", () => {
    const long: string[] = [];
    for (const { name, html } of allHtml().filter((x) => x.name.startsWith("bootstrap"))) {
      for (const line of formatHtml(html).split("\n")) {
        // A line with one or two tags (an opening tag, text with a link) can't be split further.
        if (line.length > 120 && (line.match(/<[a-z]/g) ?? []).length > 2) long.push(`${name}: ${line.trim().slice(0, 100)}`);
      }
    }
    expect(long).toEqual([]);
  });
});
