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

// [package id, family, weight range]. Every font Theme Builder offers is here, so previews show the real font.
const fonts = [
  ["figtree", "Figtree", "300 900"],
  ["nunito", "Nunito", "200 1000"],
  ["inter", "Inter", "100 900"],
  ["geist", "Geist", "100 900"],
  ["dm-sans", "DM Sans", "100 1000"],
  ["plus-jakarta-sans", "Plus Jakarta Sans", "200 800"],
  ["ibm-plex-sans", "IBM Plex Sans", "100 700"],
];
const faces = [];
for (const [id, family, weights] of fonts) {
  const pkg = nm("@fontsource-variable", id);
  copyFileSync(join(pkg, "files", `${id}-latin-wght-normal.woff2`), out("fonts", `${id}.woff2`));
  copyFileSync(join(pkg, "LICENSE"), out("fonts", `${id}-LICENSE.txt`));
  faces.push(`@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weights};src:url(/vendor/fonts/${id}.woff2) format('woff2-variations'),url(/vendor/fonts/${id}.woff2) format('woff2')}`);
}
writeFileSync(out("fonts", "fonts.css"), `/* ${fonts.map((f) => f[1]).join(", ")} (SIL Open Font License 1.1), latin, from @fontsource-variable. */\n${faces.join("\n")}\n`);
console.log(`Copied Bootstrap ${version} and ${fonts.length} fonts to public/vendor`);
