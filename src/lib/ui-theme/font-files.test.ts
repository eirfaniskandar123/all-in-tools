import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { describeFile, familyFromFile, readFontFiles, safeFileName, toCustomFont } from "./font-files";
import { cleanSettings, DEFAULT_UI } from "./settings";

const geist = readFileSync(join(process.cwd(), "public", "vendor", "fonts", "geist.woff2"));
const file = (name: string, bytes: Uint8Array | Buffer) => new File([new Uint8Array(bytes)], name);

describe("reading uploaded font files", () => {
  it("names: weight, italic and variable come from the file name", () => {
    expect(describeFile("Satoshi-Bold.woff2")).toEqual({ weight: 700, style: "normal", variable: false });
    expect(describeFile("Satoshi-SemiBoldItalic.ttf")).toEqual({ weight: 600, style: "italic", variable: false });
    expect(describeFile("Inter[wght].woff2").variable).toBe(true);
    expect(describeFile("Satoshi-Variable.woff2").variable).toBe(true);
    expect(familyFromFile("Satoshi-BoldItalic.woff2")).toBe("Satoshi");
    expect(familyFromFile("PlusJakartaSans-Regular.ttf")).toBe("Plus Jakarta Sans");
    expect(familyFromFile("open_sans_light.woff")).toBe("open sans");
    expect(familyFromFile("---.woff2")).toBe("My Font");
  });

  it("file names are made safe for CSS, or refused", () => {
    expect(safeFileName("My Font (Bold).WOFF2")).toBe("My Font -Bold-.woff2");
    expect(safeFileName("../x.woff2")).toBe("x.woff2");
    expect(safeFileName('a"b.ttf')).toBe("a-b.ttf");
    expect(safeFileName("font.exe")).toBeNull();
  });

  it("reads real font files and refuses what isn't a font", async () => {
    const { font, skipped } = await readFontFiles([
      file("Geist-Bold.woff2", geist),
      file("Geist-Regular.woff2", geist),
      file("notes.woff2", new TextEncoder().encode("hello, not a font")),
      file("logo.png", geist),
    ]);
    expect(font!.family).toBe("Geist");
    expect(font!.faces.map((f) => [f.file, f.weight])).toEqual([
      ["Geist-Regular.woff2", 400],
      ["Geist-Bold.woff2", 700],
    ]);
    expect(font!.faces[0].data.byteLength).toBe(geist.byteLength);
    expect(skipped).toEqual(["notes.woff2: not a woff2 font file", "logo.png: use .woff2, .woff, .ttf or .otf files"]);
    // What ui.css keeps passes the settings checks as it is.
    const s = cleanSettings({ ...DEFAULT_UI, font: "custom", customFont: toCustomFont(font!) });
    expect(s.font).toBe("custom");
    expect(s.customFont).toEqual(toCustomFont(font!));
  });
});
