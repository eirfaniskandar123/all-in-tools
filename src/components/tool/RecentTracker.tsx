"use client";

import { useEffect } from "react";
import { pushRecent } from "@/lib/store/recent";

/** Remembers that this tool was opened, for "Recently used" on the home page. */
export function RecentTracker({ slug }: { slug: string }) {
  useEffect(() => pushRecent(slug), [slug]);
  return null;
}
