import { Badge } from "@/components/ui/badge";
import { BADGE_LABEL, type ToolDef } from "@/tools/registry";

export function ToolBadge({ tool, className }: { tool: ToolDef; className?: string }) {
  const kind = tool.status === "soon" ? "soon" : tool.badge;
  if (!kind) return null;
  return (
    <Badge variant={kind} className={className}>
      {BADGE_LABEL[kind]}
    </Badge>
  );
}
