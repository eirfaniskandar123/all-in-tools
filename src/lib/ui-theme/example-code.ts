import { formatHtml } from "./format-html";

/** The code an example shows and copies: Blade as written, HTML laid out one element per line. */
export function exampleCode(e: { html: string; blade: string }, lang: "blade" | "html"): string {
  return lang === "html" ? formatHtml(e.html) : e.blade;
}
