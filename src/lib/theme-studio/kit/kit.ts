import { THEME_SCSS, themeCss, tokensScss } from "./css";
import { lookScss } from "./feel";
import { COMPONENTS, componentsFor, snippetHtml } from "./components";
import { ROUTE_FILE, pageBlade, styleguideBlade, styleguideHtml } from "./styleguide";
import { installMarkdown, themeFilePath, tplDir } from "./guide";
import { kitTarget, withKit, type KitSettings, type StudioTheme } from "./model";

export interface KitFile {
  path: string;
  data: string | ArrayBuffer;
}

export const kitName = (t: StudioTheme) =>
  `${t.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-theme"}-purpletab-kit.zip`;

const colourNames = (t: StudioTheme) => t.kit.palette.map((c) => c.name);

/** The theme file shown in the Theme file tab, for the chosen project. */
export function themeFile(t: StudioTheme): { path: string; code: string; language: "scss" | "css" } {
  const target = kitTarget(t);
  if (target === "vite") return { path: themeFilePath(t), code: tokensScss(t), language: "scss" };
  return { path: themeFilePath(t), code: themeCss(t, { fontBase: target === "html" ? "../fonts/" : "/fonts/" }), language: "css" };
}

/**
 * Every file in the kit, at the path it goes to in the user's project.
 * fonts: uploaded font files by name (they are only in memory, so after a reload they may be missing).
 */
export function kitFiles(t: StudioTheme, fonts: Map<string, ArrayBuffer> = new Map()): KitFile[] {
  const target = kitTarget(t);
  if (target === "other") return [];
  const files: KitFile[] = [];
  const colors = colourNames(t);
  const add = (path: string, data: string | ArrayBuffer) => files.push({ path, data });

  if (target === "html") {
    add("css/purpletab-theme.css", themeFile(t).code);
    for (const c of componentsFor("html")) add(`snippets/${c.id}.html`, snippetHtml(c, colors));
    add("styleguide.html", styleguideHtml(t.name, colors));
  } else {
    if (target === "vite") {
      add("resources/sass/purpletab/_tokens.scss", tokensScss(t));
      add("resources/sass/purpletab/_look.scss", lookScss(t));
      add("resources/sass/purpletab/_theme.scss", THEME_SCSS);
    } else if (target === "cdn") add("public/css/purpletab-theme.css", themeFile(t).code);
    else add(`public/${tplDir(t)}purpletab-theme.css`, themeFile(t).code);

    for (const c of COMPONENTS) {
      if (c.layoutOnly) {
        if (target === "vite" || target === "cdn") add(`resources/views/components/ui/${c.id}.blade.php`, pageBlade(c.id, target));
        continue;
      }
      add(`resources/views/components/ui/${c.id}.blade.php`, c.source);
    }
    add("resources/views/purpletab/styleguide.blade.php", styleguideBlade({ themeName: t.name, colors, kind: target, tplPath: t.kit.tplPath }));
    add("routes/purpletab.php", ROUTE_FILE);
  }

  if (t.kit.fontSource === "upload" && t.kit.customFont) {
    const dir = target === "html" ? "fonts/" : "public/fonts/";
    for (const f of t.kit.customFont.faces) {
      const data = fonts.get(f.file);
      if (data) add(`${dir}${f.file}`, data);
    }
  }
  add("purpletab-theme.json", themeJson(t));
  add("PURPLETAB-INSTALL.md", installMarkdown(t, [...files.map((f) => f.path), "PURPLETAB-INSTALL.md"]));
  return files;
}

/** Uploaded font files the kit needs but doesn't have (they are lost on reload). */
export function missingFonts(t: StudioTheme, fonts: Map<string, ArrayBuffer>) {
  if (t.kit.fontSource !== "upload" || !t.kit.customFont) return [];
  return t.kit.customFont.faces.map((f) => f.file).filter((f) => !fonts.has(f));
}

/** Folder tree text for a list of paths, like `tree` prints it. */
export function treeLines(paths: string[]): { text: string; dir: boolean }[] {
  type Node = { children: Map<string, Node>; file: boolean };
  const root: Node = { children: new Map(), file: false };
  for (const p of paths) {
    let n = root;
    p.split("/").forEach((part, i, all) => {
      if (!n.children.has(part)) n.children.set(part, { children: new Map(), file: i === all.length - 1 });
      n = n.children.get(part)!;
    });
  }
  const out: { text: string; dir: boolean }[] = [];
  const walk = (n: Node, prefix: string) => {
    const entries = [...n.children.entries()].sort(([a, x], [b, y]) => (x.file === y.file ? a.localeCompare(b) : x.file ? 1 : -1));
    entries.forEach(([name, child], i) => {
      const last = i === entries.length - 1;
      out.push({ text: `${prefix}${last ? "└─ " : "├─ "}${name}${child.file ? "" : "/"}`, dir: !child.file });
      if (!child.file) walk(child, `${prefix}${last ? "   " : "│  "}`);
    });
  };
  walk(root, "");
  return out;
}

const JSON_FORMAT = "purpletab-theme";

/** purpletab-theme.json: everything needed to open the theme in Theme Studio again. */
export function themeJson(t: StudioTheme) {
  return `${JSON.stringify({ format: JSON_FORMAT, version: 1, theme: t }, null, 2)}\n`;
}

/** Reads purpletab-theme.json. Returns null for anything else. */
export function readThemeJson(text: string): StudioTheme | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const d = data as { format?: string; theme?: StudioTheme };
  if (!d || d.format !== JSON_FORMAT || !d.theme || typeof d.theme.brand !== "string" || typeof d.theme.name !== "string") return null;
  const kit = (d.theme.kit ?? {}) as Partial<KitSettings>;
  // Only keep well-formed colours and names, since the file could have been edited by hand.
  const palette = Array.isArray(kit.palette)
    ? kit.palette.filter((c) => c && /^[a-z][a-z0-9-]*$/.test(c.name) && /^#[0-9a-f]{6}$/i.test(c.hex)).map((c) => ({ name: c.name, hex: c.hex.toLowerCase(), def: typeof c.def === "string" ? c.def : null, custom: !!c.custom }))
    : undefined;
  // withKit also drops a tplPath that isn't a plain path inside public/.
  return withKit({ ...d.theme, kit: { ...kit, ...(palette ? { palette } : {}) } });
}
