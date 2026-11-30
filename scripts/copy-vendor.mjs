// Copies the files Theme Studio's Bootstrap preview needs into public/vendor, so the preview
// loads them from PurpleTab itself (the site's security policy allows no outside CSS or fonts).
// Run after updating bootstrap or the @fontsource-variable packages: node scripts/copy-vendor.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const nm = (...p) => join(root, "node_modules", ...p);
const out = (...p) => join(root, "public", "vendor", ...p);

mkdirSync(out("bootstrap"), { recursive: true });
mkdirSync(out("fonts"), { recursive: true });

const bs = readFileSync(nm("bootstrap", "dist", "css", "bootstrap.min.css"), "utf8").replace(/\/\*# sourceMappingURL=[^*]*\*\/\s*$/, "");
writeFileSync(out("bootstrap", "bootstrap.min.css"), bs);
copyFileSync(nm("bootstrap", "LICENSE"), out("bootstrap", "LICENSE.txt"));
const { version } = JSON.parse(readFileSync(nm("bootstrap", "package.json"), "utf8"));

const fonts = [
  ["figtree", "Figtree"],
  ["nunito", "Nunito"],
  ["inter", "Inter"],
];
const faces = [];
for (const [id, family] of fonts) {
  const pkg = nm("@fontsource-variable", id);
  copyFileSync(join(pkg, "files", `${id}-latin-wght-normal.woff2`), out("fonts", `${id}.woff2`));
  copyFileSync(join(pkg, "LICENSE"), out("fonts", `${id}-LICENSE.txt`));
  faces.push(`@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:100 900;src:url(/vendor/fonts/${id}.woff2) format('woff2-variations'),url(/vendor/fonts/${id}.woff2) format('woff2')}`);
}
writeFileSync(out("fonts", "fonts.css"), `/* Figtree, Nunito and Inter (SIL Open Font License 1.1), latin, from @fontsource-variable. */\n${faces.join("\n")}\n`);
console.log(`Copied Bootstrap ${version} and ${fonts.length} fonts to public/vendor`);
