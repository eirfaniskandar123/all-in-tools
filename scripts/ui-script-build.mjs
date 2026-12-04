/**
 * ui.js from src/lib/ui-theme/ui-script.js and its modules (ui-chart.js, ui-table.js): one function, run once the page has
 * loaded, and kept as window.uiEnhance for content added later. Loading it twice is fine, and a
 * newer version takes over from an older one already on the page (a script pasted by an older Blade
 * file): it only adds what isn't set up yet.
 * buildUiJs is the file (served at /ui.js); buildUiScript is the same inside <script> tags, to paste.
 */
export function buildUiJs(main, ...modules) {
  const norm = (s) => s.replace(/\r\n/g, "\n").trim();
  const [header, ...rest] = norm(main).split("\n");
  if (!/· version \d+\.\d+\.\d+ ·/.test(header)) throw new Error("ui-script.js: the first line must say · version MAJOR.MINOR.PATCH ·");
  // The whole number scripts compare (window.uiEnhance.version): older ui.js files check it with >=.
  const version = Number(rest.join("\n").match(/^\/\/ Feature number (\d+) /m)?.[1]);
  if (!version) throw new Error("ui-script.js: the second line must say // Feature number N");
  const body = rest.join("\n").replace(/^import .*\n+/gm, "").replace(/^export function /gm, "function ");
  const inner = [
    `if (window.uiEnhance && window.uiEnhance.version >= ${version}) return;`,
    ...modules.map((m) => `${norm(m).replace(/^export function /gm, "function ")}\n`),
    "",
    body,
    "window.uiEnhance = uiEnhance;",
    `uiEnhance.version = ${version};`,
    'if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => uiEnhance(document));',
    "else uiEnhance(document);",
  ].join("\n");
  return `${header}\n(() => {\n${inner.replace(/^(?=.)/gm, "  ")}\n})();\n`;
}

export const buildUiScript = (main, ...modules) => `<script>\n${buildUiJs(main, ...modules).trim()}\n</script>`;
