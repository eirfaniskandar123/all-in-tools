/** Public site address. Set NEXT_PUBLIC_SITE_URL once a domain is connected. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://purple-tab.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "PurpleTab";
export const REPO_URL = "https://github.com/eirfaniskandar123/purpletab";
/** Shown on the Contact page when set (for example after a domain with email is connected). */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export const SITE_DESCRIPTION =
  "Free image tools that run in your browser: compress, resize, crop, convert and clean images, make app icons and favicons, and build colour themes for Tailwind, Bootstrap and more.";
