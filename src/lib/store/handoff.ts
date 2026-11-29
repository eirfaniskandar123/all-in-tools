/**
 * Files passed from one tool to the next ("Continue with", or the home page drop zone).
 * Kept in memory only; it survives client-side navigation and is gone when the tab closes.
 */
let pending: { files: File[]; at: number } = { files: [], at: 0 };

export function setHandoff(files: File[]) {
  pending = { files, at: Date.now() };
}

/** Files handed over in the last 15 seconds. Not cleared immediately, so React's double render in development still sees them. */
export function readHandoff(): File[] {
  return Date.now() - pending.at < 15000 ? pending.files : [];
}

export function clearHandoff() {
  pending = { files: [], at: 0 };
}
