import type { Metadata } from "next";
import Script from "next/script";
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
      <body className="antialiased">
        {children}
        <Script id="adsense" src={ADSENSE_SCRIPT} strategy="afterInteractive" crossOrigin="anonymous" />
      </body>
    </html>
  );
}
