import { uiCss } from "@/lib/ui-theme/css";
import { BREAKPOINTS, DEFAULT_UI } from "@/lib/ui-theme/settings";

/**
 * The default ui.css for Tailwind v4 projects. Save it as resources/css/ui.css. It keeps Tailwind's
 * own screen sizes, so sm: md: lg: don't move.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response(uiCss({ ...DEFAULT_UI, breakpointPreset: "tailwind", breakpoints: { ...BREAKPOINTS.tailwind } }, "tailwind"), {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
