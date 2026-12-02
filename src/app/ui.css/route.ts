import { defaultUiCss } from "@/lib/ui-theme/css";

/** The default ui.css: the `ui-` component layer with the default look, for people who skip Theme Builder. */
export const dynamic = "force-static";

export function GET() {
  return new Response(defaultUiCss(), {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
