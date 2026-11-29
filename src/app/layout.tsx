import type { Metadata } from "next";
import { ADSENSE_CLIENT, ADSENSE_SCRIPT } from "@/lib/ads";
import "./globals.css";

export const metadata: Metadata = {
  title: "Icon Refactor",
  description:
    "Turn one image into ready-to-use icons for tab bars, app icons, favicons and more, with format convert, compression and custom sizes.",
  other: {
    "google-adsense-account": ADSENSE_CLIENT,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* Google AdSense code snippet, as Google recommends: a plain async script in <head>. */}
        <script async src={ADSENSE_SCRIPT} crossOrigin="anonymous" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
