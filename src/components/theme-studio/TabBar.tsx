"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabDef<T extends string> {
  id: T;
  label: ReactNode;
  /** Small count or badge after the label. */
  count?: ReactNode;
  warn?: boolean;
}

/** Tabs with the ARIA tab pattern: arrow keys, Home and End move between tabs. */
export function TabBar<T extends string>({
  label,
  idPrefix,
  tabs,
  value,
  onChange,
  className,
  size = "md",
}: {
  label: string;
  idPrefix: string;
  tabs: TabDef<T>[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  size?: "md" | "sm";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (to: number) => {
    const next = tabs[(to + tabs.length) % tabs.length];
    onChange(next.id);
    ref.current?.querySelector<HTMLButtonElement>(`#${idPrefix}-tab-${next.id}`)?.focus();
  };
  return (
    <div
      ref={ref}
      role="tablist"
      aria-label={label}
      className={cn("flex min-w-0 gap-1 overflow-x-auto", className)}
      onKeyDown={(e) => {
        const i = tabs.findIndex((t) => t.id === value);
        if (e.key === "ArrowRight") move(i + 1);
        else if (e.key === "ArrowLeft") move(i - 1);
        else if (e.key === "Home") move(0);
        else if (e.key === "End") move(tabs.length - 1);
        else return;
        e.preventDefault();
      }}
    >
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            id={`${idPrefix}-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={`${idPrefix}-panel-${t.id}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors",
              size === "sm" ? "h-8 px-2.5 text-[13px]" : "h-10 px-3.5 text-sm",
              on ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t.label}
            {t.count !== undefined && t.count !== "" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-px font-mono text-[11px] tabular-nums",
                  t.warn ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : "bg-muted text-muted-foreground",
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const panelProps = (idPrefix: string, id: string) => ({
  id: `${idPrefix}-panel-${id}`,
  role: "tabpanel" as const,
  "aria-labelledby": `${idPrefix}-tab-${id}`,
  tabIndex: 0,
});
