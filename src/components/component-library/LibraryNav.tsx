import Link from "next/link";
import { CATEGORIES, COMPONENTS } from "@/lib/theme-studio/kit/components";
import { cn } from "@/lib/utils";

/** The side menu on a component's page: every component, grouped. */
export function LibraryNav({ current }: { current: string }) {
  return (
    <nav aria-label="Components" className="hidden h-fit flex-col gap-4 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto">
      <Link href="/components" className="px-2 text-sm font-semibold hover:text-primary">
        All components
      </Link>
      {CATEGORIES.map((cat) => (
        <div key={cat.id}>
          <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{cat.label}</p>
          <ul className="flex flex-col gap-0.5">
            {COMPONENTS.filter((c) => c.category === cat.id).map((c) => (
              <li key={c.id}>
                <Link
                  href={`/components/${c.id}`}
                  aria-current={c.id === current ? "page" : undefined}
                  className={cn("block rounded-md px-2 py-1.5 text-sm transition-colors", c.id === current ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Breadcrumb({ items }: { items: [string, string | null][] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      {items.map(([label, href], i) => (
        <span key={label} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {href ? (
            <Link href={href} className="hover:text-foreground">
              {label}
            </Link>
          ) : (
            <span aria-current="page" className="text-foreground">
              {label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
