import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { compile } from "tailwindcss";
import { UI_COMPONENTS } from "../src/lib/ui-theme/components";
import { uiCss } from "../src/lib/ui-theme/css";
import { formatHtml } from "../src/lib/ui-theme/format-html";
import { DEFAULT_UI } from "../src/lib/ui-theme/settings";
import { exampleSource } from "../src/lib/ui-theme/tailwind-native";

/**
 * The copied code is laid out one element per line. Check, in a real browser, that every example
 * draws exactly the same before and after: the same text, and every element in the same place.
 */
interface Example {
  name: string;
  html: string;
  /** Use this instead of the formatted code (for the self-check). */
  bad?: string;
}

async function compare(page: Page, head: string, examples: Example[]): Promise<string[]> {
  await page.goto("/ui.css");
  await page.setContent(`<!doctype html><html data-bs-theme="light"><head>${head}</head><body><div id="a" style="width:900px"></div><div id="b" style="width:900px"></div></body></html>`, {
    waitUntil: "load",
  });
  const diffs: string[] = [];
  for (const { name, html, bad } of examples) {
    const formatted = bad ?? formatHtml(html);
    if (formatted === html) continue;
    const r = await page.evaluate(
      ([one, two]) => {
        const shape = (id: string, h: string) => {
          const box = document.getElementById(id)!;
          box.innerHTML = h;
          const o = box.getBoundingClientRect();
          // Hidden parts (a closed menu) and fixed ones (a side panel) aren't placed in the example's box.
          const fixed = (el: Element | null): boolean => !!el && el !== box && (getComputedStyle(el).position === "fixed" || fixed(el.parentElement));
          const rects = [...box.querySelectorAll("*")].map((el) => {
            const b = el.getBoundingClientRect();
            if ((b.width === 0 && b.height === 0) || fixed(el)) return `${el.tagName} hidden`;
            return `${el.tagName} ${Math.round(b.x - o.x)},${Math.round(b.y - o.y)} ${Math.round(b.width)}x${Math.round(b.height)}`;
          });
          const text = box.innerText;
          box.innerHTML = "";
          return { text, rects };
        };
        const a = shape("a", one);
        const b = shape("b", two);
        const at = a.rects.findIndex((x, i) => x !== b.rects[i]);
        return { textA: a.text, textB: b.text, at, ra: a.rects[at], rb: b.rects[at], same: a.rects.length === b.rects.length };
      },
      [html, formatted] as const,
    );
    if (r.textA !== r.textB) diffs.push(`${name}: text ${JSON.stringify(r.textA.slice(0, 80))} vs ${JSON.stringify(r.textB.slice(0, 80))}`);
    else if (r.at >= 0 || !r.same) diffs.push(`${name}: ${r.ra} vs ${r.rb}`);
  }
  return diffs;
}

test("formatted example code draws exactly like the original, with Bootstrap", async ({ page }) => {
  test.setTimeout(120_000);
  // A self-check: a line break between two badges with no space between them would move the second one.
  const examples: Example[] = [
    { name: "self-check", html: '<span class="ui-badge">a</span><span class="ui-badge">b</span>', bad: '<span class="ui-badge">a</span>\n<span class="ui-badge">b</span>' },
    ...UI_COMPONENTS.flatMap((c) => c.examples.map((e) => ({ name: `${c.id}/${e.id}`, html: e.html }))),
  ];
  expect(examples.length).toBeGreaterThan(80);
  const diffs = await compare(page, '<link rel="stylesheet" href="/vendor/bootstrap/bootstrap.min.css"><link rel="stylesheet" href="/ui.css">', examples);
  expect(diffs.shift()).toMatch(/^self-check: /);
  expect(diffs).toEqual([]);
});

test("formatted example code draws exactly like the original, with Tailwind", async ({ page }) => {
  test.setTimeout(120_000);
  const examples: Example[] = UI_COMPONENTS.flatMap((c) => c.examples.map((e) => ({ name: `${c.id}/${e.id}`, html: exampleSource(c.id, e, "tailwind", "html") })));
  // The real Tailwind CSS for every class the examples use, built as a project would build it.
  const loadStylesheet = async (id: string, base: string) => {
    const path = id === "tailwindcss" ? join(process.cwd(), "node_modules", "tailwindcss", "index.css") : join(base, id);
    return { path, base, content: readFileSync(path, "utf8") };
  };
  const compiler = await compile(`@import "tailwindcss";\n${uiCss(DEFAULT_UI, "tailwind")}`, { base: process.cwd(), loadStylesheet });
  const classes = new Set(examples.flatMap((x) => [...x.html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/))));
  const css = compiler.build([...classes]);
  expect(css).toContain(".inline-flex");
  expect(await compare(page, `<style>${css}</style>`, examples)).toEqual([]);
});
