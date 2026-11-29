/** Re-mounts on every navigation, so each page enters with the same motion. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="motion-page">{children}</div>;
}
