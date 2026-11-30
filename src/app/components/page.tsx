import type { Metadata } from "next";
import Link from "next/link";
import { LibraryIndex } from "@/components/component-library/LibraryIndex";
import { Breadcrumb } from "@/components/component-library/LibraryNav";
import { ogImage } from "@/lib/seo";
import { COMPONENTS } from "@/lib/theme-studio/kit/components";

const title = "Bootstrap component library for Laravel";
const description = `${COMPONENTS.length} ready-made Bootstrap components for Laravel as Blade components, plus the same in plain HTML. Live examples, code to copy and options for each, in your own theme.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/components" },
  openGraph: { title, description, url: "/components", images: [ogImage("theme-studio", "Component library · PurpleTab")] },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  return (
    <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 pb-16 pt-8 sm:px-6">
      <Breadcrumb
        items={[
          ["All tools", "/"],
          ["Component library", null],
        ]}
      />
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Component library</h1>
        <p className="text-muted-foreground">
          {COMPONENTS.length} Bootstrap components for Laravel: buttons, form fields that handle validation by themselves, tables, menus, pop-ups
          and more. Each is a Blade component you use like <code className="rounded bg-muted px-1 font-mono text-[0.9em] text-foreground">&lt;x-ui.button&gt;</code>, and
          also works as plain HTML. They follow your theme, so every page matches.
        </p>
        <p className="text-sm text-muted-foreground">
          To add them to your project, make your theme in{" "}
          <Link href="/theme-studio" className="font-medium text-primary hover:underline">
            Theme Studio
          </Link>{" "}
          and download the kit. It puts every component in <code className="font-mono text-foreground">resources/views/components/ui</code>.
        </p>
      </header>
      <LibraryIndex />
    </div>
  );
}
