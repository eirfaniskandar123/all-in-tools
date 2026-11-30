import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComponentExamples } from "@/components/component-library/ComponentExamples";
import { Breadcrumb, LibraryNav } from "@/components/component-library/LibraryNav";
import { CodeBlock } from "@/components/theme-studio/CodeBlock";
import { ogImage } from "@/lib/seo";
import { CATEGORIES, COMPONENTS } from "@/lib/theme-studio/kit/components";
import { pageBlade } from "@/lib/theme-studio/kit/styleguide";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPONENTS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = COMPONENTS.find((x) => x.id === id);
  if (!c) return {};
  const title = `${c.name} component for Laravel and Bootstrap`;
  return {
    title,
    description: c.desc,
    alternates: { canonical: `/components/${c.id}` },
    openGraph: { title, description: c.desc, url: `/components/${c.id}`, images: [ogImage("theme-studio", `${c.name} · PurpleTab component library`)] },
    twitter: { card: "summary_large_image", title, description: c.desc },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const i = COMPONENTS.findIndex((x) => x.id === id);
  if (i < 0) notFound();
  const c = COMPONENTS[i];
  const prev = COMPONENTS[i - 1];
  const next = COMPONENTS[i + 1];
  const cat = CATEGORIES.find((x) => x.id === c.category)!;
  return (
    <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[210px_minmax(0,1fr)]">
      <LibraryNav current={c.id} />
      <div className="flex min-w-0 flex-col gap-8">
        <Breadcrumb
          items={[
            ["All tools", "/"],
            ["Component library", "/components"],
            [c.name, null],
          ]}
        />
        <header className="flex max-w-3xl flex-col gap-2">
          <p className="text-sm font-medium text-primary">{cat.label}</p>
          <h1 className="text-3xl font-semibold tracking-tight">{c.name}</h1>
          <code className="w-fit rounded-md bg-muted px-2 py-1 font-mono text-sm">&lt;{c.tag}&gt;</code>
          <p className="text-muted-foreground">{c.desc}</p>
        </header>

        <section aria-labelledby="examples" className="flex flex-col gap-3">
          <h2 id="examples" className="text-lg font-semibold">
            Examples
          </h2>
          <ComponentExamples id={c.id} />
        </section>

        {c.props.length > 0 && (
          <section aria-labelledby="options" className="flex flex-col gap-3">
            <h2 id="options" className="text-lg font-semibold">
              Options
            </h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="bg-muted/60 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Option
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Default
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      What it does
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {c.props.map(([name, def, what]) => (
                    <tr key={name} className="border-t border-border align-top">
                      <td className="px-3 py-2 font-mono text-xs text-foreground">{name}</td>
                      <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{def}</td>
                      <td className="px-3 py-2">{what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {c.usage && (
          <section aria-labelledby="usage" className="flex flex-col gap-3">
            <h2 id="usage" className="text-lg font-semibold">
              In a real page
            </h2>
            <CodeBlock title="With data from your controller" code={c.usage} />
          </section>
        )}

        <section aria-labelledby="file" className="flex flex-col gap-3">
          <h2 id="file" className="text-lg font-semibold">
            The component file
          </h2>
          <p className="max-w-3xl text-sm text-muted-foreground">
            It&apos;s in the kit you download from{" "}
            <Link href="/theme-studio" className="font-medium text-primary hover:underline">
              Theme Studio
            </Link>
            , at <code className="break-all font-mono text-foreground">resources/views/components/ui/{c.id}.blade.php</code>. You only need to read it to see how it works or to change it.
            {c.layoutOnly && " This one loads your theme, so the kit builds it for your kind of project (Vite is shown here)."}
          </p>
          <CodeBlock title={`resources/views/components/ui/${c.id}.blade.php`} code={c.layoutOnly ? pageBlade(c.id, "vite") : c.source} maxHeight="460px" />
        </section>

        <nav aria-label="More components" className="flex flex-wrap justify-between gap-3 border-t border-border pt-6 text-sm">
          {prev ? (
            <Link href={`/components/${prev.id}`} className="rounded-lg border border-border px-4 py-3 hover:border-primary/50">
              <span className="block text-xs text-muted-foreground">Previous</span>← {prev.name}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/components/${next.id}`} className="rounded-lg border border-border px-4 py-3 text-right hover:border-primary/50">
              <span className="block text-xs text-muted-foreground">Next</span>
              {next.name} →
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
