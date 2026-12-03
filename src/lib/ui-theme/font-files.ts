/**
 * Uploaded font files: reading them, and keeping them in this browser (IndexedDB) so the previews
 * can show the font after a reload. Files are never uploaded; ui.css only names them.
 */
import { MAX_FONT_FILES, SAFE_FONT_FAMILY, SAFE_FONT_FILE, type CustomFont, type CustomFontFace } from "./settings";

export interface StoredFontFace extends CustomFontFace {
  data: ArrayBuffer;
}
export interface StoredFont {
  family: string;
  faces: StoredFontFace[];
}

export const MAX_FONT_BYTES = 5 * 1024 * 1024;

const WEIGHT_WORDS: [RegExp, number][] = [
  [/thin|hairline/i, 100],
  [/extra-?light|ultra-?light/i, 200],
  [/light/i, 300],
  [/medium/i, 500],
  [/semi-?bold|demi-?bold/i, 600],
  [/extra-?bold|ultra-?bold/i, 800],
  [/black|heavy/i, 900],
  [/bold/i, 700],
];
const STYLE_WORDS = /[-_ ]?(thin|hairline|extra-?light|ultra-?light|light|regular|book|normal|roman|medium|semi-?bold|demi-?bold|extra-?bold|ultra-?bold|bold|black|heavy|italic|oblique|variable|vf|\[[^\]]*\])+$/gi;

/** The first bytes of each font format, so a renamed file that isn't a font is refused. */
const SIGNATURE: Record<string, (b: Uint8Array) => boolean> = {
  woff2: (b) => b[0] === 0x77 && b[1] === 0x4f && b[2] === 0x46 && b[3] === 0x32, // wOF2
  woff: (b) => b[0] === 0x77 && b[1] === 0x4f && b[2] === 0x46 && b[3] === 0x46, // wOFF
  ttf: (b) => (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0) || String.fromCharCode(...b.slice(0, 4)) === "true",
  otf: (b) => String.fromCharCode(...b.slice(0, 4)) === "OTTO" || (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0),
};

/** A file name ui.css can use: plain characters only, the extension in lower case. */
export function safeFileName(name: string): string | null {
  const m = name.match(/^(.*)\.(woff2|woff|ttf|otf)$/i);
  if (!m) return null;
  const base = m[1].replace(/[^\w.\-[\] ]/g, "-").replace(/^[^A-Za-z0-9]+/, "").slice(0, 90) || "font";
  const out = `${base}.${m[2].toLowerCase()}`;
  return SAFE_FONT_FILE.test(out) ? out : null;
}

/** Weight, style and variable from a file name like Satoshi-BoldItalic.woff2. */
export function describeFile(file: string): Omit<CustomFontFace, "file"> {
  const base = file.replace(/\.[^.]+$/, "");
  return {
    weight: (WEIGHT_WORDS.find(([r]) => r.test(base)) ?? [null, 400])[1],
    style: /italic|oblique/i.test(base) ? "italic" : "normal",
    variable: /variable|(^|[-_ ])vf($|[-_ ])|\[[^\]]*wght[^\]]*\]/i.test(base),
  };
}

/** The family from the first file's name: Satoshi-Bold.woff2 → Satoshi. */
export function familyFromFile(file: string): string {
  const name = file
    .replace(/\.[^.]+$/, "")
    .replace(STYLE_WORDS, "")
    .replace(/[-_]+/g, " ")
    .replace(/[^A-Za-z0-9 .]/g, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .trim()
    .slice(0, 60);
  return SAFE_FONT_FAMILY.test(name) ? name : "My Font";
}

/** Read font files the user picked. Bad files are listed in `skipped` with the reason. */
export async function readFontFiles(files: File[]): Promise<{ font: StoredFont | null; skipped: string[] }> {
  const faces: StoredFontFace[] = [];
  const skipped: string[] = [];
  for (const f of files) {
    const file = safeFileName(f.name);
    if (!file) {
      skipped.push(`${f.name}: use .woff2, .woff, .ttf or .otf files`);
      continue;
    }
    if (f.size > MAX_FONT_BYTES) {
      skipped.push(`${f.name}: bigger than 5 MB`);
      continue;
    }
    if (faces.length >= MAX_FONT_FILES) {
      skipped.push(`${f.name}: up to ${MAX_FONT_FILES} files`);
      continue;
    }
    if (faces.some((x) => x.file === file)) continue;
    const data = await f.arrayBuffer();
    const ext = file.split(".").pop()!;
    if (!SIGNATURE[ext](new Uint8Array(data.slice(0, 4)))) {
      skipped.push(`${f.name}: not a ${ext} font file`);
      continue;
    }
    faces.push({ file, ...describeFile(file), data });
  }
  faces.sort((a, b) => a.weight - b.weight || a.style.localeCompare(b.style));
  return { font: faces.length ? { family: familyFromFile(faces[0].file), faces } : null, skipped };
}

/** The names ui.css keeps (no file data). */
export const toCustomFont = (f: StoredFont): CustomFont => ({ family: f.family, faces: f.faces.map(({ file, weight, style, variable }) => ({ file, weight, style, variable })) });

/* ---------- Kept in this browser ---------- */

const DB = "purpletab";
const STORE = "ui-fonts";

function open(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null); // private mode or storage blocked
    }
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    } finally {
      db.close();
    }
  });
}

/** The font files saved for a theme, or null. */
export async function loadFontFiles(themeId: string): Promise<StoredFont | null> {
  const v = await run<StoredFont | undefined>("readonly", (s) => s.get(themeId));
  return v && Array.isArray(v.faces) && v.faces.every((f) => f.data instanceof ArrayBuffer) ? v : null;
}

/** Save (or with null, forget) a theme's font files. False when the browser won't store them. */
export async function saveFontFiles(themeId: string, font: StoredFont | null): Promise<boolean> {
  const r = await run<unknown>("readwrite", (s) => (font ? s.put(font, themeId) : s.delete(themeId)) as IDBRequest<unknown>);
  return r !== null;
}
