import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";
import { TOOLS, getTool } from "@/tools/registry";

/** Share images (1200 × 630) for links posted on WhatsApp, X, Facebook, Slack and others. Built once at deploy time. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: "home" }, ...TOOLS.map((t) => ({ slug: t.slug }))];
}

const CHAIRS: [number, number, number][] = [
  [3.97, 16.84, 2.1],
  [6.31, 11.83, 2.3],
  [10.61, 8.34, 2.4],
  [16, 7.1, 2.5],
  [21.39, 8.34, 2.4],
  [25.69, 11.83, 2.3],
  [28.03, 16.84, 2.1],
];

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  const title = tool ? tool.name : "Every image tool you need, in one tab.";
  const text = tool ? tool.short : "Compress, resize, convert and clean images, make app icons, and build colour themes for your code.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#09090b",
          backgroundImage: "radial-gradient(70% 60% at 50% 0%, rgba(139,92,246,0.42), rgba(9,9,11,0) 70%)",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 32 32">
            {CHAIRS.map(([cx, cy, r]) => (
              <circle key={cx} cx={cx} cy={cy} r={r} fill="#c4b5fd" />
            ))}
            <circle cx="16" cy="19.4" r="7.8" fill="#8b5cf6" />
          </svg>
          <span style={{ fontSize: 40, fontWeight: 700 }}>{SITE_NAME}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <span style={{ fontSize: tool ? 84 : 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{title}</span>
          <span style={{ fontSize: 34, color: "#a1a1aa", lineHeight: 1.3, maxWidth: 980 }}>{text}</span>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 26, color: "#c4b5fd" }}>
          <span style={{ display: "flex", padding: "8px 18px", borderRadius: 999, background: "rgba(139,92,246,0.18)", border: "1px solid rgba(167,139,250,0.5)" }}>Free</span>
          <span style={{ display: "flex", padding: "8px 18px", borderRadius: 999, background: "rgba(139,92,246,0.18)", border: "1px solid rgba(167,139,250,0.5)" }}>
            Runs in your browser
          </span>
          <span style={{ display: "flex", padding: "8px 18px", borderRadius: 999, background: "rgba(139,92,246,0.18)", border: "1px solid rgba(167,139,250,0.5)" }}>
            Files never uploaded
          </span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
