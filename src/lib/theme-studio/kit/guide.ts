import { fontInfo, isTemplate, kitTarget, type StudioTheme } from "./model";

/** Step text uses `backticks` for file names and code; the page shows them as code. */
export interface GuideStep {
  title: string;
  text: string;
  code?: { file: string; body: string; diff?: boolean };
  /** Extra content shown under the step. */
  kind?: "download" | "styleguide" | "pair" | "pairHtml";
}

export const TARGET_LABEL = {
  vite: "Laravel + Bootstrap (Vite)",
  cdn: "Laravel + Bootstrap (CDN)",
  html: "HTML + Bootstrap",
  template: "Laravel + your template's CSS",
  other: "Other (Tailwind, shadcn, Flutter…)",
} as const;

const LARAVEL_FONT_LINE = "@import url('https://fonts.bunny.net/css?family=Nunito');";

export const tplDir = (t: StudioTheme) => {
  const p = t.kit.tplPath.replace(/^\/+/, "");
  return p.includes("/") ? p.slice(0, p.lastIndexOf("/") + 1) : "";
};

/** Where the theme file goes in the user's project. */
export function themeFilePath(t: StudioTheme) {
  const target = kitTarget(t);
  if (target === "template") return `public/${tplDir(t)}purpletab-theme.css`;
  if (target === "vite") return "resources/sass/purpletab/_tokens.scss";
  if (target === "cdn") return "public/css/purpletab-theme.css";
  return "css/purpletab-theme.css";
}

const ROUTE_STEP: GuideStep = {
  title: "Turn on your library page",
  text: "Open `routes/web.php` and add this line at the bottom. It adds `/styleguide`, which only opens when `APP_ENV` in your `.env` is `local` or `dev`, never on the live site. To change where it shows, edit the list in `routes/purpletab.php`.",
  code: { file: "routes/web.php", body: "+ require __DIR__.'/purpletab.php';", diff: true },
};

export function guideSteps(t: StudioTheme): GuideStep[] {
  const target = kitTarget(t);
  if (target === "template") {
    const file = t.kit.tplPath.replace(/^\/+/, "");
    const steps: GuideStep[] = [
      {
        title: "Download your kit",
        text: `Unzip it into the main folder of your Laravel project (the folder with \`artisan\` in it). Your template's \`${file}\` is not changed.`,
        kind: "download",
      },
      {
        title: "Load your theme after the template",
        text: "Open the layout that has your template's `<link>` tags, often `resources/views/layouts/app.blade.php`. Add one line right after the template's CSS. It has to come after it, so your theme wins.",
        code: {
          file: "resources/views/layouts/app.blade.php",
          body: `  <link rel="stylesheet" href="{{ asset('${file}') }}">\n+ <link rel="stylesheet" href="{{ asset('${tplDir(t)}purpletab-theme.css') }}">`,
          diff: true,
        },
      },
    ];
    if (t.kit.tpl!.colorThemes.length) {
      steps.push({
        title: "Turn off the template's colour switcher",
        text: "Your template picks colours with `data-color-theme` on the `<html>` tag. Remove it there, or the template's own colour themes win over yours. Your tag may have other attributes too; only remove this one.",
        code: {
          file: "resources/views/layouts/app.blade.php",
          body: `- <html lang="en" data-bs-theme="light" data-color-theme="${t.kit.tpl!.colorThemes[0]}">\n+ <html lang="en" data-bs-theme="light">`,
          diff: true,
        },
      });
    }
    steps.push(
      ROUTE_STEP,
      {
        title: "Check that it worked",
        text: "Start your app and open `http://localhost:8000/styleguide`. If you still see the old colours, press Ctrl+F5 so the browser loads the new CSS.",
        code: { file: "Terminal", body: "php artisan serve" },
        kind: "styleguide",
      },
      { title: "Build pages with the components", text: "Keep using your template's layout and sidebar. Inside each page, use the components instead of typing colours and corners by hand.", kind: "pair" },
    );
    return steps;
  }

  if (target === "vite") {
    const f = fontInfo(t);
    const fontLines =
      t.kit.fontSource === "builtin" && f.bunny
        ? `- ${LARAVEL_FONT_LINE}\n+ @import url('https://fonts.bunny.net/css?family=${f.bunny}');`
        : `- ${LARAVEL_FONT_LINE}`;
    return [
      {
        title: "Download your kit",
        text: "Unzip it into the main folder of your Laravel project (the folder with `artisan` in it). The files go into these folders. Nothing you already have is replaced.",
        kind: "download",
      },
      {
        title: "Load the theme instead of plain Bootstrap",
        text: "Open `resources/sass/app.scss`. Change the Bootstrap line so your theme loads Bootstrap with your colours, corners and spacing, and change the font line to your font.",
        code: {
          file: "resources/sass/app.scss",
          body: `// Fonts\n${fontLines}\n\n// Variables\n@import 'variables';\n\n// Bootstrap\n- @import 'bootstrap/scss/bootstrap';\n+ @import 'purpletab/theme';`,
          diff: true,
        },
      },
      ROUTE_STEP,
      {
        title: "Check that it worked",
        text: "Run these in two terminals, then open `http://localhost:8000/styleguide`. You should see every component in your colours.",
        code: { file: "Terminal", body: "npm run dev\nphp artisan serve" },
        kind: "styleguide",
      },
      {
        title: "Build pages with the components",
        text: "Wrap each page in `x-ui.layout` and use the components instead of writing Bootstrap classes and styles by hand. Copy any example from `/styleguide` in your app, or from the component library on PurpleTab.",
        kind: "pair",
      },
    ];
  }

  if (target === "cdn") {
    return [
      {
        title: "Download your kit",
        text: "Unzip it into the main folder of your Laravel project (the folder with `artisan` in it). The files go into these folders. Nothing you already have is replaced.",
        kind: "download",
      },
      {
        title: "Use the kit's layout",
        text: "The kit's layout already loads Bootstrap from the CDN and then your theme file. Wrap your pages in it. If you keep your own layout, add this line after the Bootstrap link instead.",
        code: {
          file: "resources/views/layouts/app.blade.php (only if you keep your own layout)",
          body: `  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">\n+ <link href="{{ asset('css/purpletab-theme.css') }}" rel="stylesheet">`,
          diff: true,
        },
      },
      ROUTE_STEP,
      {
        title: "Check that it worked",
        text: "Start your app and open `http://localhost:8000/styleguide`. No `npm` is needed with the CDN.",
        code: { file: "Terminal", body: "php artisan serve" },
        kind: "styleguide",
      },
      { title: "Build pages with the components", text: "Wrap each page in `x-ui.layout` and use the components instead of writing Bootstrap classes and styles by hand.", kind: "pair" },
    ];
  }

  return [
    {
      title: "Download your kit",
      text: "Unzip it into the main folder of your site (the folder with `index.html` in it). The files go into these folders. Nothing you already have is replaced.",
      kind: "download",
    },
    {
      title: "Add the theme to every page",
      text: "In the `<head>` of each page, add the theme file right after Bootstrap.",
      code: {
        file: "index.html (and your other pages)",
        body: `  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">\n+ <link href="css/purpletab-theme.css" rel="stylesheet">`,
        diff: true,
      },
    },
    { title: "Check that it worked", text: "Open `styleguide.html` in your browser. You should see every component in your colours, each with its HTML to copy.", kind: "styleguide" },
    { title: "Build pages from the snippets", text: 'Copy from `snippets/`, `styleguide.html` or the component library on PurpleTab. Keep the classes as they are and don\'t add colours with `style="…"`.', kind: "pairHtml" },
  ];
}

export const BEFORE = `{{-- Before: styles typed by hand on every page --}}
<div class="card" style="border-radius: 12px; box-shadow: 0 2px 6px #ddd;">
    <div class="card-body">
        <label>Email</label>
        <input type="email" name="email" class="form-control"
            value="{{ old('email') }}">
        @error('email')
            <small style="color: red">{{ $message }}</small>
        @enderror
        <button class="btn" style="background: #7c3aed; color: #fff;">
            Save
        </button>
    </div>
</div>`;

export const AFTER = `{{-- After: components, the theme does the styling --}}
<x-ui.layout title="New order">
    <x-ui.page-header title="New order" />

    <form method="POST" action="{{ route('orders.store') }}">
        @csrf
        <x-ui.card title="Customer">
            <x-ui.input name="name" label="Name" />
            <x-ui.input name="email" label="Email" type="email" />

            <x-slot:footer>
                <x-ui.button type="submit">Save order</x-ui.button>
            </x-slot>
        </x-ui.card>
    </form>
</x-ui.layout>`;

export const AFTER_TEMPLATE = `{{-- After: your template's layout, components inside --}}
@extends('layouts.app')

@section('content')
    <x-ui.page-header title="New order" />

    <form method="POST" action="{{ route('orders.store') }}">
        @csrf
        <x-ui.card title="Customer">
            <x-ui.input name="name" label="Name" />
            <x-ui.input name="email" label="Email" type="email" />

            <x-slot:footer>
                <x-ui.button type="submit">Save order</x-ui.button>
            </x-slot>
        </x-ui.card>
    </form>
@endsection`;

export const AFTER_HTML = `<!-- Copied from snippets/card.html and snippets/input.html -->
<div class="card">
  <div class="card-header">Customer</div>
  <div class="card-body">
    <div class="mb-3">
      <label for="email" class="form-label">Email</label>
      <input type="email" id="email" name="email" class="form-control">
    </div>
  </div>
  <div class="card-footer">
    <button type="submit" class="btn btn-primary">Save order</button>
  </div>
</div>`;

export function afterExample(t: StudioTheme) {
  const target = kitTarget(t);
  return target === "html" ? AFTER_HTML : target === "template" ? AFTER_TEMPLATE : AFTER;
}

const FAQ_404: [string, string] = ["/styleguide shows 404", "Check the require line in routes/web.php, and that APP_ENV in your .env file is local or dev (or a name you added in routes/purpletab.php). Then run php artisan config:clear and php artisan route:clear."];
const FAQ_VIEWS: [string, string] = ["A component change doesn't show", "Run php artisan view:clear. Laravel keeps a copy of compiled Blade files."];

export function guideFaq(t: StudioTheme): [string, string][] {
  const target = kitTarget(t);
  if (target === "template")
    return [
      ["The colours didn't change", "Check that purpletab-theme.css comes after the template's CSS in the layout. Then press Ctrl+F5 so the browser doesn't use its saved copy."],
      ["Only some parts changed", "Remove data-color-theme from the <html> tag. If one plugin (a date picker, a chart) keeps its old colour, that colour is fixed inside the plugin's own CSS file."],
      ["Dark mode looks different from the preview", "Your template keeps its own dark backgrounds. Your theme changes the colours, corners and fonts on top of them."],
      FAQ_404,
      ["I updated or replaced the template", "Load its CSS file in Theme Studio again so it sees the changes, then download the theme file again."],
    ];
  if (target === "vite")
    return [
      ["The page still looks like plain Bootstrap", "Check that you replaced the Bootstrap line in app.scss and didn't add a second one. Then stop npm run dev and start it again."],
      ["It works on my computer but not on the server", "Run npm run build before you upload, so the new CSS goes into public/build."],
      FAQ_404,
      FAQ_VIEWS,
      ["The light/dark switch does nothing", "Dark mode needs Bootstrap 5.3 or newer. Check the version in package.json."],
    ];
  if (target === "cdn")
    return [
      ["The page still looks like plain Bootstrap", "The theme link must come after the Bootstrap link. Open the page source (Ctrl+U) and check the order."],
      ["The theme file gives a 404", "Check that purpletab-theme.css is in public/css, not resources/css."],
      FAQ_404,
      FAQ_VIEWS,
    ];
  return [
    ["The page still looks like plain Bootstrap", "The theme link must come after the Bootstrap link, and the path must match where you put the css folder."],
    ["The light/dark switch does nothing", "Dark mode needs Bootstrap 5.3 or newer. Check the version in the Bootstrap link."],
  ];
}

export function guideRules(t: StudioTheme): { ok: boolean; title: string; text: string }[] {
  const target = kitTarget(t);
  const html = target === "html";
  return [
    { ok: true, title: html ? "Use the snippets." : "Use the components.", text: html ? "Start from the files in `snippets/`, so every page matches." : "Start from `x-ui.button`, `x-ui.card` and the rest, so every page matches." },
    { ok: true, title: "Use Bootstrap classes", text: "for layout: `row`, `col-md-6`, `d-flex`, `gap-3`." },
    { ok: true, title: "Need a colour?", text: "Use `text-primary`, `bg-body-tertiary` or `var(--bs-primary)`." },
    { ok: false, title: "Don't type colours", text: 'like `#7c3aed` or `style="color:red"` in a page.' },
    { ok: false, title: "Don't set corners", text: 'with `style="border-radius:12px"`. Change Corners in Theme Studio instead.' },
    { ok: false, title: "Don't edit the theme file", text: `(\`${themeFilePath(t)}\`). It is replaced when you update the theme.` },
  ];
}

export function updateSteps(t: StudioTheme): string[] {
  const target = kitTarget(t);
  return [
    "In Theme Studio, choose **Import** and pick `purpletab-theme.json` from your project.",
    "Change what you need, then download the theme file again.",
    target === "vite"
      ? "Replace `_tokens.scss` and `_look.scss` in `resources/sass/purpletab` and run `npm run dev`. Every page updates."
      : `Replace \`${themeFilePath(t)}\` and ${target === "html" ? "refresh the page" : "press Ctrl+F5"}. Every page updates.`,
  ];
}

/** PURPLETAB-INSTALL.md: the same guide as the Use in your project tab. */
export function installMarkdown(t: StudioTheme, fileList: string[]) {
  const L: string[] = [];
  L.push(`# Your PurpleTab theme: ${t.name}`, "", `For: ${TARGET_LABEL[kitTarget(t)]}`, "");
  guideSteps(t).forEach((s, i) => {
    L.push(`## ${i + 1}. ${s.title}`, "", s.text, "");
    if (s.kind === "download") L.push("The kit contains:", "", ...fileList.map((p) => `- \`${p}\``), "");
    if (s.code) L.push(`\`${s.code.file}\``, "", s.code.diff ? "```diff" : "```", s.code.body, "```", "");
  });
  if (isTemplate(t) || kitTarget(t) !== "html") L.push("## How a page looks with the components", "", "```blade", afterExample(t), "```", "");
  L.push("## Rules for new pages", "", ...guideRules(t).map((r) => `- ${r.ok ? "Do" : "Don't"}: **${r.title}** ${r.text}`), "");
  L.push("## Change your theme later", "", ...updateSteps(t).map((s, i) => `${i + 1}. ${s}`), "");
  L.push("## Something not working?", "", ...guideFaq(t).flatMap(([q, a]) => [`**${q}**`, "", a, ""]));
  L.push("Made with PurpleTab Theme Studio.");
  return `${L.join("\n")}\n`;
}
