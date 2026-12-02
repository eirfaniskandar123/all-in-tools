"use client";

import { cn } from "@/lib/utils";

/** A row of mutually exclusive buttons. */
export function Seg<T extends string | number>({
  label,
  value,
  options,
  onChange,
  full,
  disabled,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
  full?: boolean;
  disabled?: (v: T) => boolean;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex-wrap gap-0.5 rounded-lg border border-border bg-surface p-0.5", full ? "flex" : "inline-flex")}>
      {options.map(([v, text]) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={value === v}
          disabled={disabled?.(v)}
          onClick={() => onChange(v)}
          className={cn(
            "h-7 rounded-md px-2.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40",
            full && "flex-1",
            value === v ? "bg-muted text-foreground shadow-[0_0_0_1px_var(--border)]" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** One group of settings, with a heading and an optional note on the right. */
export function Group({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5 border-t border-border py-4 first:border-t-0 first:pt-0">
      <h3 className="flex items-baseline justify-between gap-3 text-[13.5px] font-semibold">
        {title}
        {note && <span className="text-xs font-normal text-muted-foreground">{note}</span>}
      </h3>
      {children}
    </section>
  );
}

/** A label above a control, inside a group. */
export function Sub({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

export function StepHead({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export function Hint({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-xs text-muted-foreground [&_b]:font-medium [&_b]:text-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.95em] [&_code]:text-foreground", className)}>{children}</p>;
}

export const selectCls = "h-9 min-w-0 rounded-lg border border-border bg-surface px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
