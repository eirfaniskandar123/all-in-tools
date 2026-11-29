import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ToolTile({ icon: Icon, size = "md", className }: { icon: LucideIcon; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center bg-accent text-accent-foreground",
        size === "sm" && "size-9 rounded-[9px] [&_svg]:size-[18px]",
        size === "md" && "size-10 rounded-[10px] [&_svg]:size-5",
        size === "lg" && "size-12 rounded-xl shadow-[0_0_28px_var(--glow)] [&_svg]:size-6",
        className,
      )}
    >
      <Icon aria-hidden="true" />
    </span>
  );
}
