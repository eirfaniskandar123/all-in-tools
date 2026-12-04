import type { Metadata } from "next";
import Link from "next/link";
import { CodeBox } from "@/components/ui-library/Code";
import { SetupNote } from "@/components/ui-library/ComponentDoc";
import { SearchButton, Sidebar, Toc } from "@/components/ui-library/Nav";
import { WhatsNewCard, WhatsNewLine } from "@/components/ui-library/WhatsNew";
import { ogImage } from "@/lib/seo";
import { GROUPS, UI_COMPONENTS } from "@/lib/ui-theme/components";

const title = "Bootstrap components for Laravel, to copy and paste";
const description = `${UI_COMPONENTS.length} components for Laravel and Bootstrap: Blade components and plain HTML, with many styles, sizes and colours. Add one ui.css file, then copy what you need. Your existing pages don't change.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/components" },
  openGraph: { title, description, url: "/components", images: [ogImage("theme-builder", "Components · PurpleTab")] },
  twitter: { card: "summary_large_image", title, description },
};

const STEPS: [string, string][] = [
  ["Add ui.css once", "One file, after Bootstrap. It has a default look, so nothing else is needed."],
  ["Copy a component", "Blade or plain HTML. Blade users save the component's file once, in resources/views/components/pt."],
  ["Change the look any time", "Swap ui.css for your own version from Theme Builder. The code you copied stays the same."],
];

/** VS Code settings for class suggestions in Blade (HTML CSS Support), Bootstrap and Tailwind locations of ui.css. */
const VSCODE_SETTINGS = `{
  "css.enabledLanguages": ["html", "blade"],
  "css.styleSheets": ["public/css/ui.css", "resources/css/ui.css"],
  "[blade]": { "editor.quickSuggestions": { "strings": "on" } }
}`;

const EDITOR_STEPS: [string, React.ReactNode][] = [
  [
    "Install HTML CSS Support",
    <>
      The extension by ecmel, from the{" "}
      <a href="https://marketplace.visualstudio.com/items?itemName=ecmel.vscode-html-css" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
        VS Code Marketplace
      </a>
      . It reads your ui.css, so it always knows the classes in your version.
    </>,
  ],
  ["Have a Blade extension", <>The official Laravel extension or Laravel Blade Snippets, so VS Code knows .blade.php files are Blade. Most Laravel projects already have one.</>],
  ["Add the settings", <>Paste them into .vscode/settings.json in your project. They turn it on for Blade and say where ui.css is (for Bootstrap and for Tailwind).</>],
];

export default function Page() {
  return (
    <div className="mx-auto grid max-w-360 grid-cols-[minmax(0,1fr)] gap-x-10 px-4 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_12rem]">
      <Sidebar current="index" />
      <main className="min-w-0 pb-20 pt-6">
        <div className="mb-4 flex justify-end">
          <SearchButton />
        </div>
        <WhatsNewLine />
        <p className="text-sm font-medium text-primary">Getting started</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Components</h1>
        <p className="mt-2 max-w-[64ch] text-lg text-muted-foreground">
          {UI_COMPONENTS.length} components for Laravel and Bootstrap, to copy and paste: buttons in five styles, form fields that handle validation by themselves, cards, alerts and more. They only use{" "}
          <code className="font-mono text-[0.9em] text-foreground">ui-</code> classes, so your existing Bootstrap pages don&apos;t change.
        </p>

        <section id="setup" aria-labelledby="setup-h" className="scroll-mt-20 pt-8">
          <h2 id="setup-h" className="text-xl font-semibold tracking-tight">
            How it works
          </h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-xl border border-border bg-card p-4">
                <span className="mb-2 grid size-6 place-items-center rounded-full bg-accent font-mono text-xs text-primary">{i + 1}</span>
                <p className="font-medium">{t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
          <SetupNote html={false} both script />
        </section>

        <section id="editor" aria-labelledby="editor-h" className="scroll-mt-20 pt-10">
          <h2 id="editor-h" className="text-xl font-semibold tracking-tight">
            Class suggestions in VS Code
          </h2>
          <p className="mt-2 max-w-[68ch] text-muted-foreground">
            Get every <code className="font-mono text-[0.9em] text-foreground">ui-</code> class suggested as you type in <code className="font-mono text-[0.9em] text-foreground">class=&quot;&quot;</code>, in Blade and HTML, and Ctrl+click a class
            to see its CSS.
          </p>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {EDITOR_STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-xl border border-border bg-card p-4">
                <span className="mb-2 grid size-6 place-items-center rounded-full bg-accent font-mono text-xs text-primary">{i + 1}</span>
                <p className="font-medium">{t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
          <CodeBox title=".vscode/settings.json" code={VSCODE_SETTINGS} copyLabel="Copy the VS Code settings" className="mt-3" />
          <ul className="mt-3 flex max-w-[68ch] list-disc flex-col gap-1.5 pl-5 text-sm text-muted-foreground [&_code]:font-mono [&_code]:text-foreground">
            <li>
              For screen-size versions, type the class and pick the one you want: type <code>ui-text-2</code> and choose <code>md:ui-text-2xl</code>. Typing <code>md:</code> first gives it twice.
            </li>
            <li>
              Ctrl+click a class to open its rule in ui.css, or Alt+F12 to peek at it in place.
            </li>
            <li>
              Suggestions work inside <code>class=&quot;…&quot;</code> and <code>:class=&quot;…&quot;</code>, on plain tags and on <code>&lt;x-pt.*&gt;</code> components, but not inside <code>@class([...])</code>.
            </li>
            <li>
              Replaced ui.css with a new version? Run <b className="font-medium text-foreground">CSS: Clear style sheets cache</b> from the command palette, or reopen VS Code.
            </li>
            <li>
              Using Tailwind? Tailwind&apos;s own IntelliSense extension already suggests <code>bg-ui-primary</code> and the other tokens. These settings add the component classes like <code>ui-btn</code>.
            </li>
          </ul>
        </section>

        {GROUPS.map((g) => {
          const list = UI_COMPONENTS.filter((c) => c.group === g.id);
          if (!list.length) return null;
          return (
            <section key={g.id} aria-labelledby={`${g.id}-h`} className="pt-10">
              <h2 id={`${g.id}-h`} className="mb-3 text-xl font-semibold tracking-tight">
                {g.label}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((c) => (
                  <li key={c.id}>
                    <Link href={`/components/${c.id}`} className="flex h-full flex-col gap-1 rounded-xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:border-primary/60">
                      <span className="font-medium">{c.name}</span>
                      <span className="line-clamp-2 text-sm text-muted-foreground">{c.lede}</span>
                      <span className="mt-auto pt-2 font-mono text-xs text-muted-foreground">
                        &lt;{c.tag}&gt; · {c.examples.length} {c.examples.length === 1 ? "example" : "examples"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>
      <Toc
        items={[
          ["setup", "How it works"],
          ["editor", "Class suggestions in VS Code"],
        ]}
        top={<WhatsNewCard />}
      />
    </div>
  );
}
