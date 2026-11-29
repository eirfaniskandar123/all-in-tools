import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { CONTACT_EMAIL, REPO_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Report a problem, suggest a tool or ask a question about PurpleTab.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <LegalPage title="Contact" updated={false}>
      <p>Found a problem, have an idea for a new tool, or a question about privacy? We&apos;d like to hear from you.</p>

      <section>
        <h2>Report a problem or suggest a tool</h2>
        <p>
          Open an issue on{" "}
          <a href={`${REPO_URL}/issues/new`} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          . Tell us which tool you used, your browser and device, and what happened. Please don&apos;t attach private photos: a
          description or a test image is enough.
        </p>
      </section>

      {CONTACT_EMAIL && (
        <section>
          <h2>Email</h2>
          <p>
            For privacy questions and anything else, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We usually reply within a
            few working days.
          </p>
        </section>
      )}

      <section>
        <h2>Before you write</h2>
        <ul>
          <li>
            Your files are never uploaded, so we can&apos;t see, recover or delete them. Everything happens in your browser.
          </li>
          <li>
            For how the site uses data, see the <Link href="/privacy">Privacy Policy</Link> and <Link href="/terms">Terms of Use</Link>.
          </li>
        </ul>
      </section>
    </LegalPage>
  );
}
