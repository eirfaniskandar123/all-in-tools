import { CATEGORIES, componentsFor, type KitComponent } from "./components";

export const BOOTSTRAP_CDN_CSS = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
export const BOOTSTRAP_CDN_JS = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js";

const THEME_TOGGLE = `    <script>
        function toggleTheme() {
            const next = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.dataset.bsTheme = next;
            localStorage.setItem('theme', next);
        }
    </script>`;

const EARLY_THEME = `    <script>
        // Use the saved light/dark choice before the page draws, so it doesn't flash.
        document.documentElement.dataset.bsTheme = localStorage.getItem('theme') || 'light';
    </script>`;

/** Head tags that load Bootstrap and the theme, for each kind of Laravel project. */
export function headAssets(kind: "vite" | "cdn" | "template", tplPath = "assets/css/styles.css") {
  if (kind === "vite") return "    @vite(['resources/sass/app.scss', 'resources/js/app.js'])";
  if (kind === "cdn")
    return `    <link rel="stylesheet" href="${BOOTSTRAP_CDN_CSS}">
    <link rel="stylesheet" href="{{ asset('css/purpletab-theme.css') }}">`;
  const dir = tplPath.includes("/") ? tplPath.slice(0, tplPath.lastIndexOf("/") + 1) : "";
  return `    <link rel="stylesheet" href="{{ asset('${tplPath}') }}">
    <link rel="stylesheet" href="{{ asset('${dir}purpletab-theme.css') }}">`;
}

const bodyScripts = (kind: "vite" | "cdn" | "template") => (kind === "vite" ? "" : `    <script src="${BOOTSTRAP_CDN_JS}"></script>\n`);

/** resources/views/components/ui/layout.blade.php */
export function layoutBlade(kind: "vite" | "cdn") {
  return `{{-- Page layout. Wrap every page in it. See /styleguide for examples. --}}
@props(['title' => config('app.name')])

<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $title }}</title>
${EARLY_THEME}
${headAssets(kind)}
</head>
<body>
    <x-ui.navbar>
        {{ $nav ?? '' }}
        <x-slot:actions>
            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="toggleTheme()">Light / dark</button>
        </x-slot>
    </x-ui.navbar>
    <main class="container py-4">
        <x-ui.flash />
        {{ $slot }}
    </main>
${bodyScripts(kind)}${THEME_TOGGLE}
</body>
</html>
`;
}

/** resources/views/components/ui/auth-layout.blade.php */
export function authLayoutBlade(kind: "vite" | "cdn") {
  return `{{-- A page with one centred card, for login and register. See /styleguide for examples. --}}
@props(['title' => config('app.name'), 'heading' => null])

<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $title }}</title>
${EARLY_THEME}
${headAssets(kind)}
</head>
<body class="bg-body-tertiary">
    <main class="container py-5">
        <div class="row justify-content-center">
            <div class="col-sm-10 col-md-7 col-lg-5 col-xl-4">
                <div class="text-center mb-4">
                    <a href="{{ url('/') }}" class="h4 fw-semibold text-body text-decoration-none">{{ config('app.name') }}</a>
                </div>
                <x-ui.flash />
                <x-ui.card :title="$heading">
                    {{ $slot }}
                </x-ui.card>
                @isset($footer)
                    <p class="text-center small text-body-secondary mt-3 mb-0">{{ $footer }}</p>
                @endisset
            </div>
        </div>
    </main>
${bodyScripts(kind)}</body>
</html>
`;
}

/** The file for a whole-page component (layout or auth-layout), which depends on how the project loads Bootstrap. */
export function pageBlade(id: string, kind: "vite" | "cdn") {
  return id === "auth-layout" ? authLayoutBlade(kind) : layoutBlade(kind);
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Text for a Blade page: also stops Blade from reading @directives or {{ }} in it. */
const escapeBlade = (s: string) => escapeHtml(s).replace(/@/g, "&#64;").replace(/\{\{/g, "&#123;&#123;");
/**
 * Code for a <pre>, on one line: the line breaks become &#10;, so indenting the page source
 * never adds spaces inside the code people copy.
 */
const preText = (s: string) => escapeHtml(s).replace(/\n/g, "&#10;");
const indent = (s: string, n: number) =>
  s
    .split("\n")
    .map((l) => (l ? " ".repeat(n) + l : l))
    .join("\n");

/** Styles for the style guide page itself. Only theme variables, so it follows the theme too. */
const STYLEGUIDE_CSS = `<style>
    body { background: var(--bs-body-bg); }
    .sg-top { position: sticky; top: 0; z-index: 1030; backdrop-filter: blur(8px); background: color-mix(in srgb, var(--bs-body-bg) 94%, transparent); }
    .sg-nav { position: sticky; top: 5rem; max-height: calc(100vh - 6rem); overflow-y: auto; }
    .sg-nav a { display: block; padding: .25rem .75rem; border-radius: var(--bs-border-radius); color: var(--bs-secondary-color); text-decoration: none; font-size: .875rem; }
    .sg-nav a:hover, .sg-nav a.active { color: var(--bs-emphasis-color); background: var(--bs-tertiary-bg); }
    .sg-section { scroll-margin-top: 5.5rem; }
    .sg-example .card-body { overflow-x: auto; }
    .sg-code { position: relative; border-top: var(--bs-border-width) solid var(--bs-border-color); background: var(--bs-tertiary-bg); }
    .sg-code pre { margin: 0; padding: 1rem; font-size: .8125rem; max-height: 22rem; overflow: auto; }
    .sg-code .sg-copy { position: absolute; top: .5rem; right: .5rem; }
    .sg-swatch { height: 4.5rem; border-radius: var(--bs-border-radius); display: flex; align-items: end; padding: .5rem .75rem; font-weight: 600; }
    .sg-chip { font: inherit; font-family: var(--bs-font-monospace); font-size: .75rem; padding: .125rem .5rem; border: var(--bs-border-width) solid var(--bs-border-color); border-radius: var(--bs-border-radius-sm); background: var(--bs-body-bg); color: var(--bs-body-color); }
    .sg-chip:hover { border-color: var(--bs-primary); }
    [hidden] { display: none !important; }
</style>`;

/** Copy buttons, search, and the current section in the side menu. */
const STYLEGUIDE_JS = `<script>
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-sg-copy]');
        if (!btn) return;
        const text = btn.dataset.sgCopy || btn.closest('.sg-code').querySelector('pre').innerText;
        try {
            await navigator.clipboard.writeText(text);
            const before = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => (btn.textContent = before), 1200);
        } catch (err) {
            prompt('Copy this:', text);
        }
    });
    document.getElementById('sg-search').addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('[data-sg-name]').forEach((el) => {
            el.hidden = q !== '' && !el.dataset.sgName.includes(q);
        });
        document.querySelectorAll('[data-sg-group]').forEach((g) => {
            g.hidden = q !== '' && !g.querySelector('[data-sg-name]:not([hidden])');
        });
    });
    // Highlight the section you're looking at in the side menu.
    const links = [...document.querySelectorAll('.sg-nav a')];
    const seen = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        });
    }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.sg-section').forEach((s) => seen.observe(s));
</script>`;

interface PageInput {
  themeName: string;
  colors: string[];
  kind: "vite" | "cdn" | "template" | "html";
}

/** The parts shared by the Blade and HTML style guides. `code` turns example code into page text. */
function body(o: PageInput, list: KitComponent[], render: (live: string) => string, code: (text: string) => string) {
  const html = o.kind === "html";
  const nav = [
    `<div data-sg-group>`,
    `    <div class="small fw-semibold text-body-secondary text-uppercase px-3 mt-2 mb-1">Your theme</div>`,
    `    <a href="#colours" data-sg-name="colours tokens classes">Colours</a>`,
    `    <a href="#text" data-sg-name="text headings typography">Text</a>`,
    `</div>`,
    ...CATEGORIES.filter((cat) => list.some((c) => c.category === cat.id)).flatMap((cat) => [
      `<div data-sg-group>`,
      `    <div class="small fw-semibold text-body-secondary text-uppercase px-3 mt-3 mb-1">${escapeHtml(cat.label)}</div>`,
      ...list.filter((c) => c.category === cat.id).map((c) => `    <a href="#${c.id}" data-sg-name="${escapeHtml(`${c.name} ${c.tag} ${c.id}`.toLowerCase())}">${escapeBlade(c.name)}</a>`),
      `</div>`,
    ]),
  ];

  const swatches = o.colors.map(
    (c) => `<div class="col-6 col-md-4 col-xl-3">
    <div class="sg-swatch text-bg-${c}">${escapeHtml(c)}</div>
    <div class="d-flex flex-wrap gap-1 mt-2">
        <button type="button" class="sg-chip" data-sg-copy="btn-${c}">btn-${c}</button>
        <button type="button" class="sg-chip" data-sg-copy="text-${c}">text-${c}</button>
        <button type="button" class="sg-chip" data-sg-copy="bg-${c}">bg-${c}</button>
        <button type="button" class="sg-chip" data-sg-copy="text-bg-${c}">text-bg-${c}</button>
        <button type="button" class="sg-chip" data-sg-copy="var(--bs-${c})">var(--bs-${c})</button>
    </div>
</div>`,
  );

  const sections = list.map((c) => {
    const examples = c.examples(o.colors).map(
      (e) => `<div class="card sg-example mb-3">
    <div class="card-header bg-transparent">
        <div class="fw-semibold">${escapeBlade(e.title)}</div>
${e.note ? `        <div class="small text-body-secondary">${escapeBlade(e.note)}</div>\n` : ""}    </div>
    <div class="card-body">
${indent(render(html ? e.html : (e.live ?? e.blade)), 8)}
    </div>
    <div class="sg-code">
        <button type="button" class="btn btn-sm btn-outline-secondary sg-copy" data-sg-copy>Copy</button>
        <pre><code>${code(html ? e.html : e.blade)}</code></pre>
    </div>
</div>`,
    );
    const props = c.props.length
      ? `<div class="table-responsive mb-3">
    <table class="table table-sm align-top small mb-0">
        <thead><tr><th scope="col">Option</th><th scope="col">Default</th><th scope="col">What it does</th></tr></thead>
        <tbody>
${c.props.map(([n, d, w]) => `            <tr><td><code>${escapeBlade(n)}</code></td><td class="text-body-secondary">${escapeBlade(d)}</td><td>${escapeBlade(w)}</td></tr>`).join("\n")}
        </tbody>
    </table>
</div>`
      : "";
    const usage =
      !html && c.usage
        ? `<details class="mb-3">
    <summary class="fw-semibold">In a real page</summary>
    <div class="sg-code mt-2 border rounded">
        <button type="button" class="btn btn-sm btn-outline-secondary sg-copy" data-sg-copy>Copy</button>
        <pre><code>${code(c.usage)}</code></pre>
    </div>
</details>`
        : "";
    return `<section class="sg-section mb-5" id="${c.id}" data-sg-name="${escapeHtml(`${c.name} ${c.tag} ${c.id}`.toLowerCase())}">
    <h2 class="h4 mb-1">${escapeBlade(c.name)} <code class="fs-6 fw-normal">${html ? `snippets/${c.id}.html` : `&lt;${c.tag}&gt;`}</code></h2>
    <p class="text-body-secondary">${escapeBlade(html ? (c.htmlDesc ?? c.desc) : c.desc)}</p>
${indent(examples.join("\n"), 4)}
${props ? indent(props, 4) + "\n" : ""}${usage ? indent(usage, 4) + "\n" : ""}</section>`;
  });

  return `<header class="sg-top border-bottom">
    <div class="container-xxl d-flex flex-wrap align-items-center gap-3 py-3">
        <div class="me-auto">
            <div class="fw-semibold">Your components</div>
            <div class="small text-body-secondary">${escapeBlade(o.themeName)} · copy any example into your pages</div>
        </div>
        <input type="search" id="sg-search" class="form-control form-control-sm" placeholder="Search components" aria-label="Search components" style="max-width: 16rem">
        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="toggleTheme()">Light / dark</button>
    </div>
</header>
<div class="container-xxl py-4">
    <div class="row g-4">
        <nav class="col-lg-3 d-none d-lg-block" aria-label="Components">
            <div class="sg-nav">
${indent(nav.join("\n"), 16)}
            </div>
        </nav>
        <main class="col-lg-9">
            <section class="sg-section mb-5" id="colours" data-sg-name="colours tokens classes">
                <h2 class="h4 mb-1">Colours</h2>
                <p class="text-body-secondary">Every colour in your theme. Click a class to copy it. Use these instead of typing colour codes.</p>
                <div class="row g-3">
${indent(swatches.join("\n"), 20)}
                </div>
            </section>
            <section class="sg-section mb-5" id="text" data-sg-name="text headings typography">
                <h2 class="h4 mb-1">Text</h2>
                <p class="text-body-secondary">Headings and text in your theme's font.</p>
                <div class="card"><div class="card-body">
                    <h1>Heading 1</h1>
                    <h2>Heading 2</h2>
                    <h3>Heading 3</h3>
                    <h4>Heading 4</h4>
                    <p class="mb-1">Body text: the quick brown fox jumps over the lazy dog.</p>
                    <p class="text-body-secondary mb-1">Grey text (text-body-secondary) for less important details.</p>
                    <p class="small mb-0">Small text (small) for notes.</p>
                </div></div>
            </section>
${indent(sections.join("\n"), 12)}
        </main>
    </div>
</div>`;
}

export interface StyleguideInput {
  themeName: string;
  colors: string[];
  kind: "vite" | "cdn" | "template";
  tplPath?: string;
}

/** resources/views/purpletab/styleguide.blade.php: your own component library page at /styleguide. */
export function styleguideBlade(o: StyleguideInput) {
  const page = body({ ...o, kind: o.kind }, componentsFor(o.kind), (live) => live, (text) => `@verbatim${preText(text)}@endverbatim`);
  return `{{--
    Your component library: every component in your theme, with the code to copy.
    Open http://localhost:8000/styleguide while your app runs on your computer.
    Made by PurpleTab Theme Studio for the theme "${o.themeName.replace(/--|@|\{\{|\}\}/g, "")}".
--}}
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Styleguide · {{ config('app.name') }}</title>
${EARLY_THEME}
${headAssets(o.kind, o.tplPath)}
${indent(STYLEGUIDE_CSS, 4)}
</head>
<body>
${indent(page, 4)}
${bodyScripts(o.kind)}${THEME_TOGGLE}
${indent(STYLEGUIDE_JS, 4)}
</body>
</html>
`;
}

/** styleguide.html for plain HTML sites. */
export function styleguideHtml(themeName: string, colors: string[]) {
  const page = body({ themeName, colors, kind: "html" }, componentsFor("html"), (h) => h, preText);
  return `<!doctype html>
<!-- Your component library for the theme "${themeName.replace(/--/g, "-")}". Made by PurpleTab Theme Studio. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Styleguide · ${escapeHtml(themeName)}</title>
  <script>document.documentElement.dataset.bsTheme = localStorage.getItem('theme') || 'light';</script>
  <link rel="stylesheet" href="${BOOTSTRAP_CDN_CSS}">
  <link rel="stylesheet" href="css/purpletab-theme.css">
${indent(STYLEGUIDE_CSS, 2)}
</head>
<body>
${indent(page, 2)}
  <script src="${BOOTSTRAP_CDN_JS}"></script>
  <script>
    function toggleTheme() {
      const next = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.bsTheme = next;
      localStorage.setItem('theme', next);
    }
  </script>
${indent(STYLEGUIDE_JS, 2)}
</body>
</html>
`;
}

/** routes/purpletab.php */
export const ROUTE_FILE = `<?php

// Adds the /styleguide page that shows every component in your theme.
// It only opens in the environments listed below (APP_ENV in your .env file),
// never on the live site. Add or remove names to choose where it shows.

use Illuminate\\Support\\Facades\\Route;

if (app()->environment(['local', 'dev'])) {
    Route::middleware('web')->group(function () {
        Route::view('/styleguide', 'purpletab.styleguide');
    });
}
`;
