import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TemplateError, parseColor, parseTemplate, previewCss } from "./template";

/** The Bootstrap template reader, used by Theme Builder's "A Bootstrap template" start. */
const FIXTURE = readFileSync(join(__dirname, "fixtures", "template.css"), "utf8");

describe("template reader", () => {
  const tpl = parseTemplate(FIXTURE, "styles.css");

  it("finds every theme colour, primary first, and skips non-colours", () => {
    expect(tpl.colors.map((c) => c.name)).toEqual(["primary", "secondary", "success", "warning", "danger", "muted"]);
    expect(tpl.colors[0].hex).toBe("#2a7de1");
    expect(tpl.colors.some((c) => c.name === "white" || c.name === "teal")).toBe(false);
  });

  it("reads corners, font, size, heading weight, version and template parts", () => {
    expect(tpl.radius).toEqual({ button: "30px", input: "8px", card: "10px", badge: "30px" });
    expect(tpl.cardBorder).toBe(0);
    expect(tpl.font).toEqual({ name: "Poppins", stack: '"Poppins", sans-serif', remote: true });
    expect(tpl.size).toBe(15);
    expect(tpl.weight).toBe(500); // the later rule wins
    expect(tpl.version).toBe("5.3.2");
    expect(tpl.parts).toEqual(["Sidebar", "Top bar", "Select2"]);
    expect(tpl.colorThemes).toEqual(["Ocean_Theme", "Grape_Theme"]);
    expect(tpl.bodyFontImportant).toBe(true);
    expect(tpl.complete).toBe(false);
  });

  it("keeps an earlier !important value over a later plain one, like the browser", () => {
    expect(tpl.dark["body-color"]).toEqual({ v: "rgb(240 242 245 / 60%)", imp: true });
    expect(tpl.dark["body-bg"].v).toBe("#1a2636");
  });

  it("explains each problem it finds", () => {
    const text = tpl.notes.map((n) => n.text).join("\n");
    expect(text).toContain("--bs-secondary is #b30d0d, but --bs-secondary-rgb is 60, 200, 210 (#3cc8d2)");
    expect(text).toContain(".text-primary is fixed to #b30d0d with !important");
    expect(text).toContain("bg-primary is a gradient");
    expect(text).toContain("2 colour themes (Ocean_Theme, Grape_Theme)");
    expect(text).toMatch(/2 rules contain SCSS code/);
    expect(text).toContain("Button colours are written into the file");
    expect(text).toContain("Poppins is loaded from an outside font site");
    expect(tpl.notes.filter((n) => n.level === "warn")).toHaveLength(3);
  });

  it("refuses files that aren't a Bootstrap theme, with a reason", () => {
    expect(() => parseTemplate(".select2 { color: red }")).toThrow(TemplateError);
    expect(() => parseTemplate(".select2 { color: red }")).toThrow(/--bs-primary/);
  });

  it("reads hex, short hex and both rgb() syntaxes", () => {
    expect(parseColor("#FFF")).toEqual({ hex: "#ffffff", a: 1 });
    expect(parseColor("rgba(118, 139, 158, 0.75)")).toEqual({ hex: "#768b9e", a: 0.75 });
    expect(parseColor("rgb(234 239 244 / 60%)")).toEqual({ hex: "#eaeff4", a: 0.6 });
    expect(parseColor("var(--x)")).toBeNull();
  });

  it("makes the CSS safe for the preview frame", () => {
    const out = previewCss('@import url(https://fonts.example.com/x.css);\n.a{color:red}</style><script>alert(1)</script>');
    expect(out).not.toContain("@import");
    expect(out).not.toMatch(/<\/style/i);
  });
});
