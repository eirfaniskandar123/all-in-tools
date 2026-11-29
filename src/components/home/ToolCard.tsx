import Link from "next/link";
import { ToolBadge } from "@/components/site/ToolBadge";
import { ToolTile } from "@/components/site/ToolTile";
import { cn } from "@/lib/utils";
import { toolHref, type ToolDef } from "@/tools/registry";

export function ToolCard({ tool }: { tool: ToolDef }) {
  const body = (
    <>
      <span className="flex items-start justify-between gap-2">
        <ToolTile icon={tool.icon} />
        <ToolBadge tool={tool} />
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="text-base font-semibold">{tool.name}</span>
        <span className="text-sm leading-relaxed text-muted-foreground">{tool.short}</span>
      </span>
    </>
  );
  const base = "flex min-h-[168px] flex-col gap-3.5 rounded-xl border border-border bg-card p-5";
  if (tool.status === "soon") {
    return (
      <div aria-disabled="true" className={cn(base, "opacity-60")}>
        {body}
      </div>
    );
  }
  return (
    <Link
      href={toolHref(tool)}
      className={cn(
        base,
        "transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0_0_0_1px_var(--primary),0_16px_40px_-14px_var(--glow)]",
      )}
    >
      {body}
    </Link>
  );
}
