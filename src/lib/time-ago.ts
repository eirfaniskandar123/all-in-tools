const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Changed 10 minutes ago", "Changed yesterday", "Changed 1 Dec": tells same-named themes apart. */
export function changedAgo(when: number, now = Date.now()): string | undefined {
  if (!when || !Number.isFinite(when)) return undefined;
  const mins = Math.floor((now - when) / 60_000);
  if (mins < 1) return "Changed just now";
  if (mins < 60) return `Changed ${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Changed ${hours} hour${hours === 1 ? "" : "s"} ago`;
  const day = (t: number) => {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
  };
  const days = day(now) - day(when);
  if (days <= 1) return "Changed yesterday";
  if (days < 7) return `Changed ${days} days ago`;
  const d = new Date(when);
  return `Changed ${d.getDate()} ${MONTHS[d.getMonth()]}${d.getFullYear() === new Date(now).getFullYear() ? "" : ` ${d.getFullYear()}`}`;
}
