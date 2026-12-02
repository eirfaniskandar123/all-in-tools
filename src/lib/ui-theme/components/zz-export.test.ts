import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { defaultUiCss } from "../css";
import { ICON_DATA } from "../icon-data";
import { iconFile } from "./icons";
import { UI_COMPONENTS } from "./index";
it("export to the Laravel test app", () => {
  const L = "C:/Users/User/AppData/Local/Temp/claude/373f911c9ace7582/32ee5b0f-a2e6-47d1-a5c3-3398aa8300b8/scratchpad/laravel-pt/";
  for (const d of ["resources/views/components/pt", "resources/views/icons", "resources/views/pt-lib"]) { rmSync(L + d, { recursive: true, force: true }); mkdirSync(L + d, { recursive: true }); }
  for (const c of UI_COMPONENTS) {
    writeFileSync(`${L}resources/views/components/pt/${c.id}.blade.php`, c.source);
    c.examples.forEach((e) => writeFileSync(`${L}resources/views/pt-lib/${c.id}--${e.id}.blade.php`, e.blade + "\n"));
  }
  for (const n of Object.keys(ICON_DATA)) writeFileSync(`${L}resources/views/icons/${n}.blade.php`, iconFile(n));
  mkdirSync(L + "public/css", { recursive: true });
  writeFileSync(L + "public/css/ui.css", defaultUiCss());
});
