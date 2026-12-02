import { Check, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { HomeDrop } from "@/components/home/HomeDrop";
import { RecentTools } from "@/components/home/RecentTools";
import { ToolLibrary } from "@/components/home/ToolLibrary";
import { Button } from "@/components/ui/button";
import { stagger } from "@/lib/motion";
import { TOOLS } from "@/tools/registry";

const POINTS = ["Files stay on your device", "Batch up to 50 images", "No sign-up, no watermark", "Works offline"];

const STEPS = [
  { n: "01", title: "Pick a tool", text: "One tool does one job, so there is nothing to learn. Hover a category or search." },
  { n: "02", title: "Drop your files", text: "Sensible defaults are already set. Change only what you need." },
  { n: "03", title: "Download or continue", text: "Get one file or a ZIP, or send the result straight into the next tool." },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="glow-top" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-12 px-4 pb-16 pt-16 sm:px-6 sm:pt-20">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
            <span style={stagger(0)} className="motion-enter self-start rounded-full bg-accent px-3 py-1 text-[13px] font-medium text-accent-foreground ring-1 ring-primary/40">
              Free · runs in your browser · no sign-up
            </span>
            <h1 style={stagger(1)} className="motion-enter text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">Every image tool you need, in one tab.</h1>
            <p style={stagger(2)} className="motion-enter max-w-xl text-lg leading-relaxed text-muted-foreground">
              Compress, convert and clean images in a few clicks, open iPhone photos anywhere, remove backgrounds, draw pixel art profiles
              and build colour themes for your code. Your files never leave your device.
            </p>
            <div style={stagger(3)} className="motion-enter flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="#tools">Browse {TOOLS.length} tools</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/theme-builder">Try Theme Builder</Link>
              </Button>
            </div>
            <ul style={stagger(4)} className="motion-enter flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {POINTS.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 text-primary" strokeWidth={2.5} />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div style={stagger(3)} className="motion-pop glow-ring min-w-0 flex-[1_1_420px] rounded-2xl border border-border bg-card p-5">
            <HomeDrop />
          </div>
        </div>
      </section>

      <RecentTools />
      <ToolLibrary />

      <section className="border-y border-border bg-surface">
        <div className="reveal mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight">Three steps, every tool</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="motion-lift flex flex-col gap-2.5 rounded-xl border border-border bg-card p-6">
                <span className="font-mono text-[13px] font-medium text-primary">{s.n}</span>
                <span className="text-lg font-semibold">{s.title}</span>
                <span className="text-sm leading-relaxed text-muted-foreground">{s.text}</span>
              </li>
            ))}
          </ol>
          <p className="flex flex-wrap items-center gap-4 rounded-xl bg-accent px-6 py-5 text-accent-foreground ring-1 ring-primary/30">
            <ShieldCheck aria-hidden="true" className="size-6 shrink-0" />
            <span className="flex-[1_1_300px]">
              <strong className="font-semibold">Private by design.</strong> Every tool runs in your browser. Your images are never uploaded,
              stored or shared.
            </span>
          </p>
        </div>
      </section>
    </>
  );
}
