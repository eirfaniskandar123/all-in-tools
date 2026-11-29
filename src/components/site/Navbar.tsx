"use client";

import { ArrowRight, Menu } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { CATEGORIES, getTool, toolHref, toolsIn, type ToolDef } from "@/tools/registry";
import { Logo } from "./Logo";
import { ToolBadge } from "./ToolBadge";
import { ToolTile } from "./ToolTile";

function MegaItem({ tool }: { tool: ToolDef }) {
  const body = (
    <>
      <ToolTile icon={tool.icon} size="sm" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {tool.name}
          <ToolBadge tool={tool} className="h-[18px] text-[11px]" />
        </span>
        <span className="text-[13px] leading-snug text-muted-foreground">{tool.short}</span>
      </span>
    </>
  );
  if (tool.status === "soon") {
    return (
      <li className="flex items-start gap-3 rounded-xl p-3 opacity-70">
        {body}
      </li>
    );
  }
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link href={toolHref(tool)} className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted focus-visible:bg-muted">
          {body}
        </Link>
      </NavigationMenuLink>
    </li>
  );
}

export function Navbar() {
  return (
    <header className="relative z-40 border-b border-border bg-background/85 backdrop-blur">
      <NavigationMenu delayDuration={80} skipDelayDuration={200} className="mx-auto flex max-w-6xl items-center gap-8 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="PurpleTab home" className="rounded-lg">
          <Logo />
        </Link>

        <NavigationMenuList className="hidden md:flex">
          {CATEGORIES.map((c) => {
            const tools = toolsIn(c.id);
            const featured = getTool(c.featured);
            return (
              <NavigationMenuItem key={c.id} value={c.id}>
                <NavigationMenuTrigger>{c.label}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="mx-auto flex max-w-6xl gap-6 px-6 py-6">
                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      <p className="pl-3 text-xs font-medium text-muted-foreground">
                        {c.label} · {tools.length} tools · {c.blurb}
                      </p>
                      <ul className="grid grid-cols-2 gap-1 lg:grid-cols-3">
                        {tools.map((t) => (
                          <MegaItem key={t.slug} tool={t} />
                        ))}
                      </ul>
                    </div>
                    {featured && (
                      <NavigationMenuLink asChild>
                        <Link
                          href={toolHref(featured)}
                          className="hidden w-72 shrink-0 flex-col gap-2.5 rounded-xl border border-border bg-[radial-gradient(120%_90%_at_100%_0%,var(--glow),transparent_60%),var(--surface)] p-5 lg:flex"
                        >
                          <Badge variant="new" className="self-start">
                            Featured
                          </Badge>
                          <span className="text-lg font-semibold">{featured.name}</span>
                          <span className="text-sm leading-relaxed text-muted-foreground">{c.featuredText}</span>
                          <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary">
                            Open {featured.name} <ArrowRight aria-hidden="true" className="size-4" />
                          </span>
                        </Link>
                      </NavigationMenuLink>
                    )}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>

        <Sheet>
          <SheetTrigger
            className="ml-auto grid size-11 place-items-center rounded-lg border border-border text-foreground hover:bg-muted md:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent>
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo />
            <nav aria-label="All tools" className="flex flex-col gap-5 pt-2">
              {CATEGORIES.map((c) => (
                <div key={c.id} className="flex flex-col gap-1">
                  <p className="px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{c.label}</p>
                  {toolsIn(c.id).map((t) =>
                    t.status === "soon" ? (
                      <span key={t.slug} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground">
                        {t.name}
                        <ToolBadge tool={t} className="h-[18px] text-[11px]" />
                      </span>
                    ) : (
                      <SheetClose asChild key={t.slug}>
                        <Link
                          href={toolHref(t)}
                          className={cn("flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium hover:bg-muted")}
                        >
                          <t.icon aria-hidden="true" className="size-4 text-primary" />
                          {t.name}
                        </Link>
                      </SheetClose>
                    ),
                  )}
                </div>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <NavigationMenuViewport />
      </NavigationMenu>
    </header>
  );
}
