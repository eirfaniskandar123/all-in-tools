import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { it } from "vitest";
import { uiCss } from "../css";
import { DEFAULT_UI, cleanSettings } from "../settings";
import { NEEDS_BOOTSTRAP_JS, exampleCode } from "../tailwind-native";
import { ICON_DATA } from "../icon-data";
import { iconFile } from "./icons";
import { UI_JS } from "../ui-script-text";
import { UI_COMPONENTS } from "./index";

/**
 * Puts every component into a Laravel app to try them for real. Skipped unless PT_LARAVEL is set:
 *   PT_LARAVEL=/path/to/laravel-app npx vitest run laravel-export
 * Writes resources/views/components/pt/*, resources/views/icons/*, one view per example in
 * resources/views/pt-lib/, public/css/ui.css and public/js/ui.js. Then render the views in that app.
 *
 * For Tailwind v4 + Vite it also writes resources/css/ui.css (the Tailwind version) and four pages
 * that show every example the same way, so the two frameworks can be compared element by element:
 * pt-cmp/bs-html, pt-cmp/tw-html (Tailwind HTML), pt-cmp/bs-blade and pt-cmp/tw-blade. Add ?mode=dark:
 * Bootstrap pages get data-bs-theme="dark", Tailwind pages only class="dark", as in real projects.
 * PT_SETTINGS='{"look":"bold","base":15,"density":"compact"}' exports both ui.css files in another theme.
 */
const settings = cleanSettings({ ...DEFAULT_UI, ...JSON.parse(process.env.PT_SETTINGS ?? "{}") });
type Comp = (typeof UI_COMPONENTS)[number];
type Ex = Comp["examples"][number];
const BS_HEAD = `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
<link rel="stylesheet" href="/css/ui.css">
<script src="/js/ui.js" defer></script>`;
// Tailwind's default page font and text colour differ from Bootstrap's; use Bootstrap's here so the
// two can be measured. The components set their own colours either way.
const TW_HEAD = `@vite('resources/css/app.css')
<script src="/js/ui.js" defer></script>
<style>body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue","Noto Sans","Liberation Sans",Arial,sans-serif;line-height:1.5;color:#212529;background:#fff}.dark body{color:#dee2e6;background:#212529}</style>`;
const page = (head: string, body: string, tailwind: boolean) => `<!doctype html>
${tailwind ? `<html lang="en" class="{{ request('mode') === 'dark' ? 'dark' : '' }}">` : `<html lang="en" data-bs-theme="{{ request('mode', 'light') }}">`}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}
</head>
<body>
<main style="padding:16px;display:grid;gap:24px">
${body}
</main>
</body>
</html>
`;
const section = (id: string, inner: string) => `<section data-ex="${id}">\n${inner}\n</section>`;
const all = (fn: (c: Comp, e: Ex) => string | null) => UI_COMPONENTS.flatMap((c) => c.examples.map((e) => fn(c, e)).filter((x): x is string => x !== null)).join("\n");
const isPage = (c: Comp) => c.id === "layout" || c.id === "auth-layout";
const tailwindBlade = (c: Comp) => !NEEDS_BOOTSTRAP_JS.includes(c.id);
const target = process.env.PT_LARAVEL;

it.skipIf(!target)("exports the components to a Laravel app", () => {
  const at = (p: string) => join(target!, p);
  for (const d of ["resources/views/components/pt", "resources/views/icons", "resources/views/pt-lib"]) {
    rmSync(at(d), { recursive: true, force: true });
    mkdirSync(at(d), { recursive: true });
  }
  for (const c of UI_COMPONENTS) {
    writeFileSync(at(`resources/views/components/pt/${c.id}.blade.php`), c.source);
    for (const e of c.examples) writeFileSync(at(`resources/views/pt-lib/${c.id}--${e.id}.blade.php`), `${e.blade}\n`);
  }
  for (const n of Object.keys(ICON_DATA)) writeFileSync(at(`resources/views/icons/${n}.blade.php`), iconFile(n));
  mkdirSync(at("public/css"), { recursive: true });
  writeFileSync(at("public/css/ui.css"), uiCss(settings));
  mkdirSync(at("public/js"), { recursive: true });
  writeFileSync(at("public/js/ui.js"), UI_JS);

  // Both files use the same screen sizes, so the two frameworks switch at the same widths.
  writeFileSync(at("resources/css/ui.css"), uiCss(settings, "tailwind"));
  rmSync(at("resources/views/pt-cmp"), { recursive: true, force: true });
  mkdirSync(at("resources/views/pt-cmp/tw"), { recursive: true });
  const html = (code: (c: Comp, e: Ex) => string) => all((c, e) => (isPage(c) ? null : section(`${c.id}--${e.id}`, `@verbatim\n${code(c, e)}\n@endverbatim`)));
  writeFileSync(at("resources/views/pt-cmp/bs-html.blade.php"), page(BS_HEAD, html((_, e) => e.html), false));
  writeFileSync(at("resources/views/pt-cmp/tw-html.blade.php"), page(TW_HEAD, html((c, e) => exampleCode(c.id, e, "tailwind", "html")), true));
  for (const c of UI_COMPONENTS.filter(tailwindBlade)) for (const e of c.examples) writeFileSync(at(`resources/views/pt-cmp/tw/${c.id}--${e.id}.blade.php`), `${exampleCode(c.id, e, "tailwind", "blade")}\n`);
  const blade = (dir: string) => all((c, e) => (tailwindBlade(c) && !isPage(c) ? section(`${c.id}--${e.id}`, `@include('${dir}.${c.id}--${e.id}')`) : null));
  writeFileSync(at("resources/views/pt-cmp/bs-blade.blade.php"), page(BS_HEAD, blade("pt-lib"), false));
  writeFileSync(at("resources/views/pt-cmp/tw-blade.blade.php"), page(TW_HEAD, blade("pt-cmp.tw"), true));
});
