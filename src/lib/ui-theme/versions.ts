/**
 * ui.css versions follow semantic versioning, MAJOR.MINOR.PATCH, shown in each file's first line:
 * - MAJOR: a redesign that needs changes to your pages (1 was the old x-ui kit, the ui- layer is 2).
 * - MINOR: new components or classes. Nothing is removed or renamed, so older files keep working.
 * - PATCH: fixes.
 *
 * Code compares a whole number instead, the feature number: UI_VERSION here, --ui-version in ui.css
 * and uiEnhance.version in ui.js. It goes up by one with every MAJOR or MINOR release and stays the
 * same for a PATCH. Files people already have compare it (ui.js checks --ui-version >= 5), so it has
 * to stay a whole number. Until December 2026 it was also the version people saw: "version 1" to
 * "version 6" are 2.0.0 to 2.5.0.
 *
 * A new release: add it at the top of RELEASES, set UI_VERSION and UI_RELEASE to match, change the
 * first line of ui-script.js, and give new components `since: UI_VERSION`'s new value.
 */
export const UI_VERSION = 6;
/** The version people see. */
export const UI_RELEASE = "2.5.0";

export interface Release {
  /** The feature number (see above). */
  level: number;
  /** MAJOR.MINOR.PATCH */
  version: string;
  date: string;
  title: string;
  /** What changed; links point at the docs. */
  items: { text: string; href?: string; isNew?: boolean }[];
  /** "2.1 adds …": what an older file is missing. */
  adds?: string;
  /** Short labels for the "What's new" card: [label, note, href]. */
  highlights?: [string, string, string][];
}

export const RELEASES: Release[] = [
  {
    level: 6,
    version: "2.5.0",
    date: "December 2026",
    title: "Data table",
    adds: "the data table and its parts (toolbar, filter chips, bulk actions, column picker, footer, person cell, row menu)",
    items: [
      { text: "Data table: search, filter menus, sorting, ticking rows for bulk actions, rows per page and pages, in one component that reads your Laravel paginator. Everything is in the address bar, and it turns into cards on phones.", href: "/components/data-table", isNew: true },
      { text: "Its parts work on their own too: table toolbar, filter chips, bulk actions, row tick box, column picker, row menu, person cell and table footer.", href: "/components/table-toolbar", isNew: true },
      { text: "Small tables can search and sort in the browser (client), with no page load.", href: "/components/data-table#client" },
      { text: "Pagination: info=\"false\" leaves out its Showing line, for the table footer." },
      { text: "ui.js 2.5.0: select all, the bulk bar's count, the column picker (remembered per table), menus that close by themselves and stay on screen, and rows per page without a button. Everything from earlier versions is unchanged." },
    ],
    highlights: [
      ["Data table", "Search, filters, bulk actions", "/components/data-table"],
      ["Table parts", "Toolbar, chips, footer …", "/components/table-toolbar"],
    ],
  },
  {
    level: 5,
    version: "2.4.0",
    date: "December 2026",
    title: "Tables on phones, and DataTables",
    adds: "tables on phones (data-ui-mobile), compact rows, a header that stays, and the DataTables look",
    items: [
      { text: 'Tables on phones: put a table in <div data-ui-mobile="cards">, "scroll" or "columns". Cards turn each row into a card with its column names; scroll keeps the first column in place; columns folds the less important ones away behind a button.', href: "/components/table#cards", isNew: true },
      { text: "It goes by the table's own width, so a table in a narrow card or side panel changes too.", href: "/components/table#cards" },
      { text: "Compact rows (ui-table-compact), a header that stays in view (ui-table-sticky) and a look for ticked rows (aria-selected).", href: "/components/table#compact", isNew: true },
      { text: "DataTables: pages using the DataTables jQuery plugin (1.x or 2.x, plain or Bootstrap 5, with Responsive) get your theme's look inside .ui-datatables, without changing their code.", href: "/components/datatables", isNew: true },
      { text: 'Pagination: on phones the page numbers become "Page 2 of 10".', href: "/components/pagination" },
      { text: "Theme Builder: leave the DataTables look out in Get file." },
      { text: "ui.js 2.4.0 fills in the column names for cards and adds the fewer-columns button. Everything from earlier versions is unchanged." },
    ],
    highlights: [
      ["Tables on phones", "Cards, scroll, fewer columns", "/components/table#cards"],
      ["DataTables", "Your tables, in your theme", "/components/datatables"],
    ],
  },
  {
    level: 4,
    version: "2.3.0",
    date: "December 2026",
    title: "Gradients",
    adds: "the gradients (ui-bg-gradient, ui-text-gradient and the ui-bg-linear-… building blocks)",
    items: [
      { text: "Your theme gradient in one class: ui-bg-gradient for backgrounds, ui-text-gradient for text, and ui-bg-gradient-{colour} for any colour.", href: "/components/utilities/gradients", isNew: true },
      { text: "Gradient building blocks named like Tailwind's: ui-bg-linear-to-r (8 directions and 8 angles), ui-bg-radial and ui-bg-conic, with ui-from-, ui-via- and ui-to- in every colour and shade, and ui-from-10% … for where each colour sits.", href: "/components/utilities/gradients", isNew: true },
      { text: "Colours blend in OKLab where the browser can, so blue to yellow doesn't turn grey in the middle." },
      { text: "Theme Builder: set the theme gradient in the Colours step, and leave the building blocks out in Get file." },
      { text: "ui.js is 2.3.0 too (nothing changed in it). Everything from earlier versions is unchanged." },
    ],
    highlights: [
      ["Gradients", "ui-bg-gradient, ui-text-gradient", "/components/utilities/gradients"],
      ["Building blocks", "ui-bg-linear-to-r ui-from-…", "/components/utilities/gradients"],
    ],
  },
  {
    level: 3,
    version: "2.2.0",
    date: "December 2026",
    title: "Charts, and ui.js",
    adds: "the charts (line, column, bar, segmented bar, meter list and sparkline) and the chart colours",
    items: [
      { text: "Charts: line, column and bar charts drawn from a plain table, with tooltips, keyboard support and a Show as table button.", href: "/components/line-chart", isNew: true },
      { text: "Segmented bar and meter list, in CSS only.", href: "/components/segmented-bar", isNew: true },
      { text: "Sparkline, and a trend option on the Stat card.", href: "/components/sparkline", isNew: true },
      { text: "Chart colours: eight colours in a fixed order that stay easy to tell apart, also for colour-blind people, with their own dark versions." },
      { text: "ui.js: one script file for the select menu, colour field and charts, added once next to ui.css. Blade components no longer paste the script themselves." },
      { text: "Theme Builder: leave the charts out of ui.css if you don't use them." },
      { text: "Everything from 2.0 and 2.1 is unchanged." },
    ],
    highlights: [
      ["Charts", "Line, column, bar", "/components/line-chart"],
      ["Segmented bar", "Instead of a pie", "/components/segmented-bar"],
      ["ui.js", "One script for all", "/components/whats-new#ui-js"],
    ],
  },
  {
    level: 2,
    version: "2.1.0",
    date: "December 2026",
    title: "Select menu, Colour field and utilities",
    adds: "the Select menu, the Colour field and the utility classes",
    items: [
      { text: "Select menu: a dropdown with search, colour dots, groups and notes, built on a normal <select>.", href: "/components/select-menu", isNew: true },
      { text: "Colour field: a colour swatch with its hex code and your theme's colours.", href: "/components/colour-field", isNew: true },
      { text: "Utilities: background, text and border colours in every shade (your own colours too), text sizes, weights, corners, shadows and borders, with sm: to xxl: versions and hover: and focus: versions.", href: "/components/utilities", isNew: true },
      { text: "Theme Builder: choose which utilities go in your ui.css, with the size each one adds." },
      { text: "Everything from 2.0 is unchanged." },
    ],
    highlights: [
      ["Select menu", "Search, dots, groups", "/components/select-menu"],
      ["Colour field", "Swatch and hex code", "/components/colour-field"],
      ["Utilities", "Shades, text, corners, md:", "/components/utilities"],
    ],
  },
  {
    level: 1,
    version: "2.0.0",
    date: "2 December 2026",
    title: "First release",
    items: [{ text: "46 components for Bootstrap and Tailwind, as Blade and HTML. Your own colours and your own font were added to 2.0 later and need no new file." }],
  },
];

/** -1, 0 or 1, comparing two MAJOR.MINOR.PATCH versions. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) < (pb[i] || 0) ? -1 : 1;
  return 0;
}

/** The version people see for a feature number, without a ".0" patch: 6 → "2.5". */
export function versionName(level: number): string {
  const first = RELEASES.filter((r) => r.level === level).at(-1);
  return first ? first.version.replace(/\.0$/, "") : String(level);
}

/**
 * The feature number of the ui.css a file is. It reads --ui-version first, then the first line
 * ("· version 2.5.0 ·", or "· version 6 ·" before December 2026). A file from before versions is 1.
 */
export function readVersion(css: string): number {
  const head = css.slice(0, 40_000);
  const ok = (n: number) => (Number.isFinite(n) && n >= 1 && n < 1000 ? n : 1);
  const level = head.match(/--ui-version:\s*(\d+)\s*;/)?.[1];
  if (level) return ok(Number(level));
  const semver = head.match(/^\/\*! ui\.css[^\n]*· version (\d+\.\d+\.\d+) ·/)?.[1];
  if (semver) return RELEASES.find((r) => compareVersions(r.version, semver) <= 0)?.level ?? 1;
  const old = head.match(/^\/\*! ui\.css[^\n]*· version (\d+) ·/)?.[1];
  return old ? ok(Number(old)) : 1;
}
