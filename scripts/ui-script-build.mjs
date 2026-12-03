/**
 * The copy-and-paste <script> from src/lib/ui-theme/ui-script.js: the same function, run once the
 * page has loaded, and kept as window.uiEnhance for content added later. Loading it twice is fine.
 */
export function buildUiScript(source) {
  const src = source.replace(/\r\n/g, "\n").trim();
  const [header, ...rest] = src.split("\n");
  const body = rest.join("\n").replace(/^export function uiEnhance/m, "function uiEnhance");
  const inner = [
    "if (window.uiEnhance) return;",
    body,
    "window.uiEnhance = uiEnhance;",
    'if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => uiEnhance(document));',
    "else uiEnhance(document);",
  ].join("\n");
  return `<script>\n${header}\n(() => {\n${inner.replace(/^(?=.)/gm, "  ")}\n})();\n</script>`;
}
