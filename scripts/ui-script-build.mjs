/**
 * ui.js from src/lib/ui-theme/ui-script.js and ui-chart.js: one function, run once the page has
 * loaded, and kept as window.uiEnhance for content added later. Loading it twice is fine.
 * buildUiJs is the file (served at /ui.js); buildUiScript is the same inside <script> tags, to paste.
 */
export function buildUiJs(main, charts) {
  const norm = (s) => s.replace(/\r\n/g, "\n").trim();
  const [header, ...rest] = norm(main).split("\n");
  const body = rest.join("\n").replace(/^import .*\n+/gm, "").replace(/^export function /gm, "function ");
  const inner = [
    "if (window.uiEnhance) return;",
    norm(charts).replace(/^export function /gm, "function "),
    "",
    body,
    "window.uiEnhance = uiEnhance;",
    'if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => uiEnhance(document));',
    "else uiEnhance(document);",
  ].join("\n");
  return `${header}\n(() => {\n${inner.replace(/^(?=.)/gm, "  ")}\n})();\n`;
}

export const buildUiScript = (main, charts) => `<script>\n${buildUiJs(main, charts).trim()}\n</script>`;
