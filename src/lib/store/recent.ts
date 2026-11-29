/** Recently used tools, kept in this browser only (localStorage) to show on the home page. */

const KEY = "purpletab:recent-tools";
const MAX = 6;

export function readRecent(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list.filter((s): s is string => typeof s === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function pushRecent(slug: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([slug, ...readRecent().filter((s) => s !== slug)].slice(0, MAX)));
  } catch {
    /* storage blocked: the list is a convenience only */
  }
}

export function clearRecent() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
