"use client";

import { cn } from "@/lib/utils";

/** A row of mutually exclusive buttons (shadcn Tabs look, button semantics). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex w-full gap-1 rounded-lg bg-muted p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-8 flex-1 rounded-md px-2 text-[13px] font-medium transition",
            value === o.value
              ? "bg-card text-foreground shadow-[0_0_0_1px_var(--border),0_4px_14px_-6px_var(--glow)]"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
