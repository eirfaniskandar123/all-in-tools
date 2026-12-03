import { cn } from "@/lib/utils";

/** Seven chairs in an arc above a round table (seen from above), so the mark also reads as a paw with seven toes. */
const CHAIRS: [number, number, number][] = [
  [3.97, 16.84, 2.1],
  [6.31, 11.83, 2.3],
  [10.61, 8.34, 2.4],
  [16, 7.1, 2.5],
  [21.39, 8.34, 2.4],
  [25.69, 11.83, 2.3],
  [28.03, 16.84, 2.1],
];

/** PurpleTab mark: a round table with seven chairs, shaped like a paw. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("logo-mark shrink-0 drop-shadow-[0_0_10px_var(--glow)]", className)}
    >
      {CHAIRS.map(([cx, cy, r], i) => (
        <circle
          key={i}
          className="logo-chair"
          style={{ fill: "color-mix(in srgb, var(--primary) 70%, #fff)", ["--i" as string]: i }}
          cx={cx}
          cy={cy}
          r={r}
        />
      ))}
      <circle cx="16" cy="19.4" r="7.8" style={{ fill: "var(--primary)" }} />
      <circle cx="16" cy="19.4" r="5.2" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="1" />
    </svg>
  );
}

/** The mark, the name and a small "by Eirfan" byline under it. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("logo flex items-center gap-2.5 text-lg font-semibold tracking-tight", className)}>
      <LogoMark />
      <span className="flex flex-col leading-[1.05]">
        PurpleTab
        <small className="text-[11px] font-medium tracking-normal text-muted-foreground">by Eirfan</small>
      </span>
    </span>
  );
}
