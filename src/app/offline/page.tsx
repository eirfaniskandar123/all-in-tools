import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false },
};

/** Shown by the service worker when a page that wasn't opened before can't load without a connection. */
export default function Offline() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-accent text-accent-foreground">
        <WifiOff aria-hidden="true" className="size-7" />
      </span>
      <h1 className="text-3xl font-semibold tracking-tight">You&apos;re offline</h1>
      <p className="text-muted-foreground">
        This page hasn&apos;t been opened on this device yet, so it needs a connection. Tools you&apos;ve used before still work offline.
      </p>
      <Link href="/" className="font-medium text-primary hover:underline">
        Go to all tools
      </Link>
    </div>
  );
}
