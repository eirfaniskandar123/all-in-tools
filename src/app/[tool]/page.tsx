import { notFound } from "next/navigation";
import { ToolPage } from "@/components/tool/ToolPage";
import { ToolShell } from "@/components/tool/ToolShell";
import { toolMetadata } from "@/lib/seo";
import { TOOLS, getTool } from "@/tools/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.filter((t) => t.status === "live" && t.kind === "image").map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }) {
  return toolMetadata((await params).tool);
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
