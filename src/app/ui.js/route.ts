import { UI_JS } from "@/lib/ui-theme/ui-script-text";

/** ui.js: the one script for ui.css (select menu, colour field, charts). The same for every theme. */
export const dynamic = "force-static";

export function GET() {
  return new Response(UI_JS, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
