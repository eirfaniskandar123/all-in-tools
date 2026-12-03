import type { Metadata } from "next";
import { WhatsNewDoc } from "@/components/ui-library/WhatsNewDoc";
import { ogImage } from "@/lib/seo";

const title = "What's new in the PurpleTab components and ui.css";
const description = "Each ui.css version and what it added: the Select menu, the Colour field and utility classes in version 2. Check your ui.css and get the updated file.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/components/whats-new" },
  openGraph: { title, description, url: "/components/whats-new", images: [ogImage("theme-builder", "What's new · PurpleTab components")] },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  return <WhatsNewDoc />;
}
