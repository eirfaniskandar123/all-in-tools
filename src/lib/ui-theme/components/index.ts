import { BUTTON, ICON } from "./button";
import { ALERT, BADGE, CARD, PROGRESS, SPINNER } from "./display";
import { CHECKBOX, INPUT, RADIO, SELECT, SWITCH, TEXTAREA } from "./forms";
import { GROUPS, type UiComponent } from "./types";

export { GROUPS, cap, type GroupId, type UiComponent, type UiExample } from "./types";

const ALL: UiComponent[] = [BUTTON, INPUT, TEXTAREA, SELECT, CHECKBOX, SWITCH, RADIO, CARD, BADGE, ICON, PROGRESS, ALERT, SPINNER];

/** Every component, in group order, then in the order written. */
export const UI_COMPONENTS: UiComponent[] = GROUPS.flatMap((g) => ALL.filter((c) => c.group === g.id));

export const componentById = (id: string) => UI_COMPONENTS.find((c) => c.id === id);

/** The component files a component needs: its own, then the ones it uses (and theirs). */
export function filesFor(c: UiComponent): UiComponent[] {
  const out: UiComponent[] = [];
  const add = (x: UiComponent | undefined) => {
    if (!x || out.includes(x)) return;
    out.push(x);
    for (const id of x.uses ?? []) add(componentById(id));
  };
  add(c);
  return out;
}
