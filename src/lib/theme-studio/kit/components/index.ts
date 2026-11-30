import { ACTIONS } from "./actions";
import { CORE } from "./core";
import { DISPLAY } from "./display";
import { FEEDBACK } from "./feedback";
import { FORMS } from "./forms";
import { LAYOUT } from "./layout";
import { NAVIGATION } from "./navigation";
import { CATEGORIES, type KitComponent } from "./types";

export { CATEGORIES, cap, type Category, type Example, type KitComponent } from "./types";

const ALL = [...CORE, ...ACTIONS, ...FORMS, ...DISPLAY, ...FEEDBACK, ...NAVIGATION, ...LAYOUT];

/** Every component, in category order (as listed in CATEGORIES), then in the order written. */
export const COMPONENTS: KitComponent[] = CATEGORIES.flatMap((cat) => ALL.filter((c) => c.category === cat.id));

/** The components a project gets: template projects keep their template's own page layout. */
export const componentsFor = (kind: "vite" | "cdn" | "html" | "template") => COMPONENTS.filter((c) => !(kind === "template" && c.layoutOnly));

/** All examples of a component as one HTML snippet file. */
export function snippetHtml(c: KitComponent, colors: string[]) {
  return `${c.examples(colors)
    .map((e) => `<!-- ${c.name}: ${e.title} -->\n${e.html}`)
    .join("\n\n")}\n`;
}
