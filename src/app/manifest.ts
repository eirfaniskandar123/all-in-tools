import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

/** Lets PurpleTab be installed as an app (desktop and phone). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME}: every image tool in one tab`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    categories: ["photo", "productivity", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Compress image", url: "/compress-image" },
      { name: "HEIC to JPG", url: "/heic-to-jpg" },
      { name: "Remove background", url: "/remove-background" },
      { name: "Pixel Profile Maker", url: "/pixel-profile-maker" },
    ],
  };
}
