/**
 * The files to save for a component, as the component page's file browser lists them and as its
 * "Download all" zip holds them: the component's own Blade file, the parts it uses, the icons it
 * draws, and (shown only, never in the zip) its example controller.
 */
import { UI_COMPONENTS, filesFor, type UiComponent } from "./components";
import { iconFile, iconsIn } from "./components/icons";

export type FileSection = "This component" | "Its parts" | "Shared" | "Icons" | "Example";
export const FILE_SECTIONS: FileSection[] = ["This component", "Its parts", "Shared", "Icons", "Example"];

export interface ComponentFile {
  /** Where it goes in a Laravel app, or a description for the example. */
  path: string;
  /** The file name shown in the list. */
  label: string;
  code: string;
  section: FileSection;
  /** For Shared files: how many components outside this one use it too. */
  others?: number;
  /** In the zip. The example controller isn't: it's there to read and adapt. */
  inZip: boolean;
}

/** Components that use a file but aren't part of this component (so a reader may have it already). */
function usersOutside(fileId: string, mine: Set<string>): number {
  return UI_COMPONENTS.filter((o) => !mine.has(o.id) && filesFor(o).some((f) => f.id === fileId)).length;
}

export function componentFiles(c: UiComponent): ComponentFile[] {
  const parts = filesFor(c);
  const mine = new Set(parts.map((p) => p.id));
  const out: ComponentFile[] = parts.map((p) => {
    const others = p.id === c.id ? 0 : usersOutside(p.id, mine);
    return {
      path: `resources/views/components/pt/${p.id}.blade.php`,
      label: `${p.id}.blade.php`,
      code: p.source,
      section: p.id === c.id ? "This component" : others > 0 ? "Shared" : "Its parts",
      ...(others > 0 ? { others } : {}),
      inZip: true,
    };
  });
  const icons = [...new Set([...c.examples.flatMap((e) => iconsIn(e.blade)), ...parts.flatMap((p) => [...iconsIn(p.source), ...(p.icons ?? [])])])].sort();
  for (const n of icons) out.push({ path: `resources/views/icons/${n}.blade.php`, label: `${n}.blade.php`, code: iconFile(n), section: "Icons", inZip: true });
  if (c.usage) out.push({ path: "Example: controller and routes", label: "Controller and routes", code: c.usage, section: "Example", inZip: false });
  return out.sort((a, b) => FILE_SECTIONS.indexOf(a.section) - FILE_SECTIONS.indexOf(b.section));
}
