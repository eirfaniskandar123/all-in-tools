/** Small helpers that write the theme file in a readable layout. */

/** A CSS rule, one declaration per line. Lines starting with "/*" are comments; "" is a blank line. */
export function rule(selector: string, lines: (string | false | null | undefined)[], opts: { alignValues?: boolean } = {}) {
  let list = lines.filter((l): l is string => typeof l === "string").map((l) => l.replace(/;\s+\/\*/, "; /*").replace(/:\s+/, ": "));
  const isDecl = (l: string) => /^--?[\w-]+:\s/.test(l) || /^[a-z-]+:\s/.test(l);
  if (opts.alignValues) {
    const w = Math.max(...list.filter(isDecl).map((l) => l.indexOf(":")));
    list = list.map((l) => (isDecl(l) ? l.replace(/^([^:]+):\s/, (_, p: string) => `${p}: ${" ".repeat(w - p.length)}`) : l));
  }
  // Line up the short comments after declarations.
  const withNote = list.filter((l) => isDecl(l) && /; \/\*/.test(l));
  const cw = Math.min(44, Math.max(0, ...withNote.map((l) => l.indexOf("; /*") + 1)));
  list = list.map((l) => (isDecl(l) && /; \/\*/.test(l) ? l.replace(/; \/\*/, `;${" ".repeat(Math.max(1, cw - l.indexOf("; /*")))}/*`) : l));
  return `${selector} {\n${list.map((l) => (l ? `  ${l}` : "")).join("\n")}\n}`;
}

/** A section heading in the theme file. */
export function heading(title: string, ...notes: string[]) {
  const top = `/* ${title} `.padEnd(76, "-");
  return notes.length ? `${top}\n${notes.map((n) => `   ${n}`).join("\n")} */` : `${top} */`;
}

/** Mixes a colour variable with another colour, so it follows the variable when it changes. */
export const cmix = (name: string, pct: number, other: string) => `color-mix(in srgb, var(--bs-${name}) ${pct}%, ${other})`;
export const see = (name: string, opacity: string) => `color-mix(in srgb, var(--bs-${name}) calc(var(${opacity}, 1) * 100%), transparent)`;
