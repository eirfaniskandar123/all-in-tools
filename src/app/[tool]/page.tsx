import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPage } from "@/components/tool/ToolPage";
import { ToolShell } from "@/components/tool/ToolShell";
import { TOOLS, getTool } from "@/tools/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.filter((t) => t.status === "live" && t.kind === "image").map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }): Promise<Metadata> {
  const tool = getTool((await params).tool);
  if (!tool) return {};
  return {
    title: tool.title ?? tool.name,
    description: tool.description ?? tool.short,
    alternates: { canonical: `/${tool.slug}` },
    openGraph: { title: tool.title ?? tool.name, description: tool.description ?? tool.short, url: `/${tool.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool || tool.status !== "live" || tool.kind !== "image") notFound();
  return (
    <ToolPage slug={slug}>
      <ToolShell slug={slug} />
    </ToolPage>
  );
}
