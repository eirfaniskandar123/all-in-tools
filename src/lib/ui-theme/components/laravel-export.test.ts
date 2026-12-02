import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { it } from "vitest";
import { defaultUiCss } from "../css";
import { ICON_DATA } from "../icon-data";
import { iconFile } from "./icons";
import { UI_COMPONENTS } from "./index";

/**
 * Puts every component into a Laravel app to try them for real. Skipped unless PT_LARAVEL is set:
 *   PT_LARAVEL=/path/to/laravel-app npx vitest run laravel-export
 * Writes resources/views/components/pt/*, resources/views/icons/*, one view per example in
 * resources/views/pt-lib/, and public/css/ui.css. Then render the views in that app.
 */
const target = process.env.PT_LARAVEL;

it.skipIf(!target)("exports the components to a Laravel app", () => {
  const at = (p: string) => join(target!, p);
  for (const d of ["resources/views/components/pt", "resources/views/icons", "resources/views/pt-lib"]) {
    rmSync(at(d), { recursive: true, force: true });
    mkdirSync(at(d), { recursive: true });
  }
  for (const c of UI_COMPONENTS) {
    writeFileSync(at(`resources/views/components/pt/${c.id}.blade.php`), c.source);
    for (const e of c.examples) writeFileSync(at(`resources/views/pt-lib/${c.id}--${e.id}.blade.php`), `${e.blade}\n`);
  }
  for (const n of Object.keys(ICON_DATA)) writeFileSync(at(`resources/views/icons/${n}.blade.php`), iconFile(n));
  mkdirSync(at("public/css"), { recursive: true });
  writeFileSync(at("public/css/ui.css"), defaultUiCss());
});
