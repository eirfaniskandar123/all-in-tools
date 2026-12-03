import type { Metadata } from "next";
import Link from "next/link";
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
      <Toc items={[]} top={<WhatsNewCard />} />
    </div>
  );
}
