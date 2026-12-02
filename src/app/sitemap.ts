import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { UI_COMPONENTS as COMPONENTS } from "@/lib/ui-theme/components";
import { LIVE_TOOLS } from "@/tools/registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    ...LIVE_TOOLS.map((t) => ({ url: `${SITE_URL}/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${SITE_URL}/components`, changeFrequency: "monthly", priority: 0.7 },
    ...COMPONENTS.map((c) => ({ url: `${SITE_URL}/components/${c.id}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
