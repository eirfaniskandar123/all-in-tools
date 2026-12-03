import { ArrowRight, BadgeCheck, CodeXml, Image as ImageIcon, Layers, ShieldCheck, WifiOff, Zap } from "lucide-react";
import Link from "next/link";
import { HomeDrop } from "@/components/home/HomeDrop";
import { IconStrip } from "@/components/home/IconStrip";
import { KitDemo } from "@/components/home/KitDemo";
import { RecentTools } from "@/components/home/RecentTools";
import { ToolLibrary } from "@/components/home/ToolLibrary";
import { stagger } from "@/lib/motion";
import { ICON_LIBRARY } from "@/lib/icons/meta";
import { getTool, toolHref, type ToolDef } from "@/tools/registry";

const POINTS = [
  { icon: ShieldCheck, text: "Files stay on your device" },
  { icon: Layers, text: "Up to 50 images at once" },
  { icon: WifiOff, text: "Works offline" },
  { icon: BadgeCheck, text: "No watermark, no account" },
];

const POPULAR = ["compress-image", "heic-to-jpg", "remove-background", "resize-image", "convert-to-webp"].map(getTool).filter((t): t is ToolDef => !!t);

const KIT_STEPS = [
  { n: "1", href: "/theme-builder", title: "Theme Builder", text: "Colours, font, corners and motion. Download one file." },
  { n: "2", href: "/components", title: "Components", text: "Copy buttons, forms, tables and more. They follow your theme." },
  { n: "3", href: "/icons", title: "Icons", text: `${(Math.floor(ICON_LIBRARY.count / 100) * 100).toLocaleString("en")}+ icons to copy as SVG, Blade or Tailwind.` },
];

const WHY = [
  { icon: ShieldCheck, title: "Private by design", text: "Every tool runs in your browser. Images are never uploaded, stored or shared." },
  { icon: Zap, title: "No waiting", text: "No upload or download time. Big batches finish in seconds." },
  { icon: WifiOff, title: "Works offline", text: "Install it as an app; tools keep working without a connection." },
  { icon: BadgeCheck, title: "Free, no account", text: "No sign-up, no watermark and no limits on how often you use it." },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="glow-top" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-14 pb-14 sm:px-6 sm:pt-16">
          <span style={stagger(0)} className="motion-enter self-start rounded-full bg-accent px-3 py-1 text-[13px] font-medium text-accent-foreground ring-1 ring-primary/40">
            Free · runs in your browser · no sign-up
          </span>
          <h1 style={stagger(1)} className="motion-enter max-w-[16ch] text-4xl leading-[1.04] font-semibold tracking-tight text-balance sm:text-6xl">
            Tools for your images. <em className="text-primary not-italic">A design kit</em> for your app.
          </h1>
          <p style={stagger(2)} className="motion-enter max-w-[60ch] text-lg leading-relaxed text-muted-foreground">
            Make photos smaller, change formats and clean them up without uploading anything. Building an app? Make your theme once, then copy components and icons that
            already match it.
          </p>

          <div className="mt-2 grid gap-4 lg:grid-cols-2">
            <div style={stagger(3)} className="motion-pop flex min-w-0 flex-col gap-3.5 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <p className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
                <span className="grid size-8.5 place-items-center rounded-lg bg-muted text-primary">
                  <ImageIcon className="size-4.5" aria-hidden="true" />
                </span>
                For everyone
              </p>
              <h2 className="text-[22px] font-semibold tracking-tight">I have an image</h2>
              <p className="text-[14.5px] text-muted-foreground">Drop it here and pick what to do. It never leaves your device.</p>
              <HomeDrop />
              <ul className="flex flex-wrap gap-2" aria-label="Popular tools">
                {POPULAR.map((t) => (
                  <li key={t.slug}>
                    <Link href={toolHref(t)} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[13px] transition-colors hover:border-primary hover:text-accent-foreground">
                      <t.icon className="size-3.5 text-primary" aria-hidden="true" />
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={stagger(4)}
              className="motion-pop glow-ring flex min-w-0 flex-col gap-3.5 rounded-2xl border border-primary/35 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--accent)_70%,var(--card)),var(--card))] p-5 sm:p-6"
            >
              <p className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
                <span className="grid size-8.5 place-items-center rounded-lg bg-muted text-primary">
                  <CodeXml className="size-4.5" aria-hidden="true" />
                </span>
                For developers
              </p>
              <h2 className="text-[22px] font-semibold tracking-tight">I&apos;m building an app</h2>
              <p className="text-[14.5px] text-muted-foreground">Bootstrap or Tailwind, Laravel or plain HTML. Three steps, one theme file.</p>
              <ol className="grid gap-2.5 sm:grid-cols-3">
                {KIT_STEPS.map((s) => (
                  <li key={s.n}>
                    <Link href={s.href} className="motion-lift flex h-full flex-col gap-1 rounded-xl border border-border bg-surface p-3.5">
                      <span className="font-mono text-xs font-medium text-primary">{s.n}</span>
                      <span className="text-[15px] font-semibold">{s.title}</span>
                      <span className="text-[13px] leading-snug text-muted-foreground">{s.text}</span>
                    </Link>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/theme-builder" className="inline-flex h-10.5 items-center gap-2 rounded-lg bg-primary px-4.5 text-[14.5px] font-semibold text-primary-foreground shadow-[0_8px_24px_-10px_var(--glow)] hover:opacity-90">
                  Start your theme <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link href="/components" className="inline-flex h-10.5 items-center rounded-lg border border-border bg-card px-4.5 text-[14.5px] font-semibold hover:border-primary">
                  Browse components
                </Link>
              </div>
            </div>
          </div>

          <ul style={stagger(5)} className="motion-enter flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-muted-foreground">
            {POINTS.map((p) => (
              <li key={p.text} className="flex items-center gap-2">
                <p.icon aria-hidden="true" className="size-4 text-primary" />
                {p.text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <RecentTools />
      <ToolLibrary />

      <section id="kit" aria-labelledby="kit-heading" className="reveal scroll-mt-6 border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[12.5px] font-medium tracking-wide text-primary uppercase">Design kit for developers</p>
            <h2 id="kit-heading" className="max-w-[22ch] text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Make your theme once. Every component follows it.
            </h2>
            <p className="max-w-[62ch] text-muted-foreground">
              Pick a colour and a look: the components change with it. In your app it&apos;s the same: one theme file, then copy any component. Your old pages stay as
              they are until you move them over.
            </p>
          </div>
          <KitDemo />
          <IconStrip />
        </div>
      </section>

      <section aria-labelledby="why-heading" className="reveal border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[12.5px] font-medium tracking-wide text-primary uppercase">Why PurpleTab</p>
            <h2 id="why-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Private, free and fast
            </h2>
          </div>
          <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <li key={w.title} className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4.5">
                <span className="flex items-center gap-2 text-[15px] font-semibold">
                  <w.icon className="size-4.5 text-primary" aria-hidden="true" />
                  {w.title}
                </span>
                <span className="text-[13.5px] text-muted-foreground">{w.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
