import { uiCss } from "@/lib/ui-theme/css";
import { DEFAULT_UI } from "@/lib/ui-theme/settings";

/** The default ui.css for Tailwind v4 projects. Save it as resources/css/ui.css. */
export const dynamic = "force-static";

export function GET() {
  return new Response(uiCss(DEFAULT_UI, "tailwind"), {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
