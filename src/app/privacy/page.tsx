import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy · Icon Refactor" };

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        Icon Refactor is designed so that <strong>your images never leave your device</strong>. This policy explains
        that, and the data involved in hosting the website and showing advertising that keeps the tool free.
      </p>

      <section>
        <h2>1. Your images</h2>
        <ul>
          <li>
            Images you open are processed <strong>entirely inside your browser</strong> using standard web APIs (Canvas).
          </li>
          <li>
            They are <strong>not uploaded</strong> to any server and are <strong>never shared</strong> with us,
            advertisers or anyone else.
          </li>
          <li>Generated icons and the ZIP file are created on your device and saved directly to it.</li>
        </ul>
      </section>

      <section>
        <h2>2. Data stored on your device</h2>
        <p>
          The &quot;Recent files&quot; feature keeps up to 5 of your recent images (under 1.5 MB each) in your
          browser&apos;s local storage so you can reopen them. This data stays on your device. You can remove it at any
          time by clearing this site&apos;s data in your browser settings.
        </p>
      </section>

      <section>
        <h2>3. Advertising (Google AdSense)</h2>
        <p>
          This site shows ads from <strong>Google AdSense</strong> to fund the free service. Ads appear only in clearly
          labelled &quot;Advertisement&quot; spaces.
        </p>
        <ul>
          <li>
            Google and its partners use cookies and similar technologies to serve ads based on your visits to this and
            other websites, to limit how often you see an ad, and to measure ad performance and prevent fraud.
          </li>
          <li>
            Ads may be <strong>personalised</strong> based on your interests, or non-personalised depending on your
            choices and location.
          </li>
          <li>
            Learn how Google uses information from sites that use its services:{" "}
            <a href="https://policies.google.com/technologies/partner-sites" {...ext}>
              policies.google.com/technologies/partner-sites
            </a>
            .
          </li>
          <li>
            You can turn off personalised ads in{" "}
            <a href="https://adssettings.google.com" {...ext}>
              Google Ad Settings
            </a>
            , or opt out of third-party vendors&apos; cookies at{" "}
            <a href="https://www.aboutads.info/choices" {...ext}>
              aboutads.info
            </a>
            .
          </li>
          <li>
            Visitors in the European Economic Area, the United Kingdom and Switzerland are asked for consent through
            Google&apos;s certified consent message before personalised ads or ad cookies are used, and can change their
            choice at any time.
          </li>
        </ul>
        <p>Ad providers never receive your images or the icons you create.</p>
      </section>

      <section>
        <h2>4. Hosting</h2>
        <p>
          The website is hosted by Vercel Inc. Like any web host, Vercel processes basic technical data needed to deliver
          the page, such as your IP address, browser type and request time, for security and operations. This data is
          handled under{" "}
          <a href="https://vercel.com/legal/privacy-policy" {...ext}>
            Vercel&apos;s Privacy Policy
          </a>
          .
        </p>
      </section>

      <section>
        <h2>5. What we do not do</h2>
        <ul>
          <li>We do not run our own analytics or tracking scripts.</li>
          <li>We do not ask for accounts, names or email addresses.</li>
          <li>We do not sell personal information.</li>
        </ul>
      </section>

      <section>
        <h2>6. Children</h2>
        <p>
          The Service is not directed at children under 13 and does not knowingly collect personal information from
          them.
        </p>
      </section>

      <section>
        <h2>7. Changes and contact</h2>
        <p>
          If this policy changes, the &quot;Last updated&quot; date above will change. Questions can be raised with the
          All-in Tools team through the project repository.
        </p>
      </section>
    </LegalPage>
  );
}
