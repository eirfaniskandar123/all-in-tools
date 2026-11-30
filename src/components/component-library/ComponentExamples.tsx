"use client";

import { COMPONENTS } from "@/lib/theme-studio/kit/components";
import { ExampleCard } from "./ExampleCard";
import { ThemeBar, useLibraryTheme } from "./LibraryTheme";

/** The live examples on a component's page, in the chosen theme. */
export function ComponentExamples({ id }: { id: string }) {
  const lib = useLibraryTheme();
  const c = COMPONENTS.find((x) => x.id === id);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-4">
      <ThemeBar lib={lib} />
      {c.examples(lib.colors).map((e, i) => (
        <ExampleCard key={`${c.id}-${i}-${lib.id}`} c={c} e={e} theme={lib.preview} />
      ))}
    </div>
  );
}
