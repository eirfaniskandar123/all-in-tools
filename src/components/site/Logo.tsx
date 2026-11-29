import { cn } from "@/lib/utils";

/** PurpleTab mark: a round table (oval top, one leg, round base). */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("shrink-0 drop-shadow-[0_0_10px_var(--glow)]", className)}
    >
      <rect x="14" y="13.5" width="4" height="10" rx="1" style={{ fill: "color-mix(in srgb, var(--primary) 55%, #000)" }} />
      <ellipse cx="16" cy="25" rx="7" ry="2.5" style={{ fill: "color-mix(in srgb, var(--primary) 70%, #000)" }} />
      <path d="M3 9.5v2.5a13 4.5 0 0 0 26 0V9.5Z" style={{ fill: "color-mix(in srgb, var(--primary) 55%, #000)" }} />
      <ellipse cx="16" cy="9.5" rx="13" ry="4.5" style={{ fill: "var(--primary)" }} />
      <ellipse cx="13" cy="8.3" rx="6.5" ry="1.4" fill="#fff" opacity="0.28" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 text-lg font-semibold tracking-tight", className)}>
      <LogoMark />
      PurpleTab
    </span>
  );
}
