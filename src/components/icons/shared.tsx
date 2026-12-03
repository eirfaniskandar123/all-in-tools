"use client";

import { useEffect, useState } from "react";
import { readIconFile, type Icon, type IconFile } from "@/lib/icons/library";
import { ICON_LIBRARY } from "@/lib/icons/meta";

let cache: Promise<Icon[]> | null = null;

/** The icon data, loaded once per visit (about 150 KB gzipped, cached by the browser for good). */
export function useIcons(): { icons: Icon[] | null; error: string | null } {
  const [icons, setIcons] = useState<Icon[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    cache ??= fetch(ICON_LIBRARY.file)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<IconFile>;
      })
      .then(readIconFile);
    cache.then(
      (list) => live && setIcons(list),
      () => {
        cache = null;
        if (live) setError("The icons didn't load. Check your connection and reload the page.");
      },
    );
    return () => {
      live = false;
    };
  }, []);
  return { icons, error };
}

/**
 * One icon. `inner` comes from the icon data, which the build checks holds only plain shapes
 * (icons.test.ts), so it's safe to put into the page.
 */
export function IconSvg({ icon, size = 24, stroke = 2, className }: { icon: Icon; size?: number | string; stroke?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon.inner }}
    />
  );
}

/** A saved choice that survives reloads, when the browser allows it. */
export function useStored<T extends object>(key: string, initial: T, clean: (raw: Partial<T>) => T): [T, (patch: Partial<T>) => void] {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(clean({ ...initial, ...(JSON.parse(raw) as Partial<T>) }));
    } catch {
      /* storage blocked or damaged: start fresh */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = (patch: Partial<T>) =>
    setValue((v) => {
      const next = clean({ ...v, ...patch });
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* the choice lasts for this visit */
      }
      return next;
    });
  return [value, update];
}
