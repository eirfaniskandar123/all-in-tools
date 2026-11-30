"use client";

import { useMemo, useState } from "react";
import { EXPORTERS, getExporter, type ExportGroup } from "@/lib/theme-studio/exporters";
import { legacyTheme } from "@/lib/theme-studio/kit/model";
import { cn } from "@/lib/utils";
import { CodeBlock } from "./CodeBlock";
import { useStudio } from "./studio";

const GROUPS: ExportGroup[] = ["Web", "Data", "Mobile"];

/** Theme code for projects that don't use Bootstrap (Tailwind, shadcn/ui, Flutter, …). */
export function OtherExports() {
  const { theme } = useStudio();
  const [id, setId] = useState("tailwind4");
  const exporter = getExporter(id);
  const t = useMemo(() => legacyTheme(theme), [theme]);
  const code = useMemo(() => exporter.build(t), [exporter, t]);
  return (
    <section aria-labelledby="export-heading" className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <div>
        <h2 id="export-heading" className="font-semibold">
          Theme code for your project
        </h2>
        <p className="text-sm text-muted-foreground">Pick your framework. The code uses your main colour, neutral greys, corners and font.</p>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {GROUPS.map((g) => (
          <div key={g} role="group" aria-label={`${g} formats`} className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">{g}</span>
            {EXPORTERS.filter((e) => e.group === g).map((e) => (
              <button
                key={e.id}
                type="button"
                aria-pressed={e.id === id}
                onClick={() => setId(e.id)}
                className={cn(
                  "h-8 rounded-md px-2.5 text-[13px] font-medium transition-[background-color,color,transform] duration-200 ease-smooth active:scale-95",
                  e.id === id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {e.label}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Where: </span>
        {exporter.where}
      </p>
      <CodeBlock key={id} title={`${exporter.file} · ${exporter.language}`} code={code} download={exporter.file} maxHeight="480px" />
    </section>
  );
}
