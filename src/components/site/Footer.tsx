import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { CATEGORIES, toolsIn, toolHref } from "@/tools/registry";
import { REPO_URL } from "@/lib/site";
import { InstallApp } from "./InstallApp";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <AdSlot id="footer" />
      </div>
      <div className="reveal mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-10 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:grid-cols-[1.6fr_repeat(6,minmax(0,1fr))]">
        <div className="col-span-2 flex max-w-xs flex-col gap-3 sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Free image and code-theme tools that run in your browser. Your files never leave your device.
          </p>
          <InstallApp />
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} PurpleTab · MIT License</p>
        </div>
        {CATEGORIES.map((c) => (
          <nav key={c.id} aria-label={`${c.label} tools`} className="flex flex-col gap-2.5">
            <p className="text-sm font-semibold">{c.label}</p>
            {toolsIn(c.id)
              .map((t) => (
                <Link key={t.slug} href={toolHref(t)} className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground">
                  {t.name}
                </Link>
              ))}
          </nav>
        ))}
        <nav aria-label="PurpleTab" className="flex flex-col gap-2.5">
          <p className="text-sm font-semibold">PurpleTab</p>
          <Link href="/components" className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground">
            Component library
          </Link>
          <Link href="/about" className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground">
            About
          </Link>
          <Link href="/contact" className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground">
            Contact
          </Link>
          <Link href="/privacy" className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground">
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground">
            Terms of Use
          </Link>
          <a
            href={REPO_URL}
            className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
            rel="noopener noreferrer"
            target="_blank"
          >
            Source code
          </a>
        </nav>
      </div>
    </footer>
  );
}
