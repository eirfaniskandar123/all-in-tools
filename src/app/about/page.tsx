import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { ogImage } from "@/lib/seo";
import { CATEGORIES, TOOLS, toolsIn } from "@/tools/registry";

export const metadata: Metadata = {
  title: "About PurpleTab",
  description: "PurpleTab is a free set of image and design tools that run entirely in your browser. Here is how it works and why it is free.",
  alternates: { canonical: "/about" },
  openGraph: { images: [ogImage("home", "PurpleTab")] },
};

export default function About() {
  return (
    <LegalPage title="About PurpleTab" updated={false}>
      <p>
        PurpleTab is a free set of {TOOLS.length} simple tools for everyday image jobs: making photos smaller, changing their size or
        format, hiding private details, removing backgrounds, turning images into a PDF, and making icons, pixel art and colour
        themes for websites and apps.
      </p>

      <section>
        <h2>Your files stay on your device</h2>
        <p>
          Most online image tools upload your photos to a server, process them there and send them back. PurpleTab works differently:
          every tool runs inside your web browser, using the same technology that shows web pages. Your images are never uploaded, so
          they can&apos;t be stored, read or leaked by anyone. That matters for ID copies, contracts, family photos and unreleased work.
        </p>
        <p>
          It also makes PurpleTab fast. There is no upload or download wait, and once a tool has loaded it keeps working even if your
          connection drops. You can install PurpleTab as an app from your browser&apos;s menu.
        </p>
      </section>

      <section>
        <h2>The tools</h2>
        <ul>
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <strong>{c.label}:</strong>{" "}
              {toolsIn(c.id).map((t, i, all) => (
                <span key={t.slug}>
                  <Link href={`/${t.slug}`}>{t.name}</Link>
                  {i < all.length - 1 ? ", " : "."}
                </span>
              ))}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>How PurpleTab is free</h2>
        <p>
          PurpleTab has no accounts, no paid plan, no watermarks and no daily limits. Hosting is paid for by a small number of clearly
          labelled ads from Google AdSense. Ads never see your files. The <Link href="/privacy">Privacy Policy</Link> explains exactly what
          data the website and the ads use.
        </p>
      </section>

      <section>
        <h2>Open source</h2>
        <p>
          PurpleTab is open source under the MIT License, so anyone can check how it handles files. The code is on{" "}
          <a href="https://github.com/eirfaniskandar123/purpletab" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          . Ideas for new tools are welcome on the <Link href="/contact">Contact</Link> page.
        </p>
      </section>
    </LegalPage>
  );
}
