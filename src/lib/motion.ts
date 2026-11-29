import type { CSSProperties } from "react";

/** Inline style that sets the stagger index used by .motion-enter / .motion-pop (see docs/MOTION.md). */
export const stagger = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Scroll to the top, smoothly unless the visitor asked for reduced motion. */
export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
