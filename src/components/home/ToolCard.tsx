import Link from "next/link";
import { ToolBadge } from "@/components/site/ToolBadge";
import { ToolTile } from "@/components/site/ToolTile";
import { toolHref, type ToolDef } from "@/tools/registry";

export function ToolCard({ tool }: { tool: ToolDef }) {
  return (
    <Link
      href={toolHref(tool)}
      className="motion-lift group flex min-h-[168px] flex-col gap-3.5 rounded-xl border border-border bg-card p-5"
    >
      <span className="flex items-start justify-between gap-2">
        <ToolTile icon={tool.icon} className="transition-transform duration-300 ease-smooth group-hover:-rotate-6 group-hover:scale-110" />
        <ToolBadge tool={tool} />
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="text-base font-semibold">{tool.name}</span>
        <span className="text-sm leading-relaxed text-muted-foreground">{tool.short}</span>
      </span>
    </Link>
  );
}
