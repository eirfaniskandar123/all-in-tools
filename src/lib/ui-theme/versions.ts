/**
 * ui.css versions. A new version adds components or classes (never removes or renames them), so a
 * file made with an older version keeps working but doesn't style what came later. Each ui.css says
 * its version in its first line and as --ui-version; files from before versions say nothing (1).
 */
export const UI_VERSION = 6;

export interface Release {
  v: number;
  date: string;
  title: string;
  /** What changed; links point at the docs. */
  items: { text: string; href?: string; isNew?: boolean }[];
  /** "Version 2 adds …": what an older file is missing. */
  adds?: string;
  /** Short labels for the "What's new" card: [label, note, href]. */
  highlights?: [string, string, string][];
}

export const RELEASES: Release[] = [
  {
    v: 6,
    date: "December 2026",
    title: "Data table",
    adds: "the data table and its parts (toolbar, filter chips, bulk actions, column picker, footer, person cell, row menu)",
    items: [
      { text: "Data table: search, filter menus, sorting, ticking rows for bulk actions, rows per page and pages, in one component that reads your Laravel paginator. Everything is in the address bar, and it turns into cards on phones.", href: "/components/data-table", isNew: true },
      { text: "Its parts work on their own too: table toolbar, filter chips, bulk actions, row tick box, column picker, row menu, person cell and table footer.", href: "/components/table-toolbar", isNew: true },
      { text: "Small tables can search and sort in the browser (client), with no page load.", href: "/components/data-table#client" },
      { text: "Pagination: info=\"false\" leaves out its Showing line, for the table footer." },
      { text: "ui.js version 6: select all, the bulk bar's count, the column picker (remembered per table), menus that close by themselves and stay on screen, and rows per page without a button. Everything from earlier versions is unchanged." },
    ],
    highlights: [
      ["Data table", "Search, filters, bulk actions", "/components/data-table"],
      ["Table parts", "Toolbar, chips, footer …", "/components/table-toolbar"],
    ],
  },
  {
    v: 5,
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
      { text: "ui.js version 5 fills in the column names for cards and adds the fewer-columns button. Everything from earlier versions is unchanged." },
    ],
    highlights: [
      ["Tables on phones", "Cards, scroll, fewer columns", "/components/table#cards"],
      ["DataTables", "Your tables, in your theme", "/components/datatables"],
    ],
  },
  {
    v: 4,
    date: "December 2026",
    title: "Gradients",
    adds: "the gradients (ui-bg-gradient, ui-text-gradient and the ui-bg-linear-… building blocks)",
    items: [
      { text: "Your theme gradient in one class: ui-bg-gradient for backgrounds, ui-text-gradient for text, and ui-bg-gradient-{colour} for any colour.", href: "/components/utilities/gradients", isNew: true },
      { text: "Gradient building blocks named like Tailwind's: ui-bg-linear-to-r (8 directions and 8 angles), ui-bg-radial and ui-bg-conic, with ui-from-, ui-via- and ui-to- in every colour and shade, and ui-from-10% … for where each colour sits.", href: "/components/utilities/gradients", isNew: true },
      { text: "Colours blend in OKLab where the browser can, so blue to yellow doesn't turn grey in the middle." },
      { text: "Theme Builder: set the theme gradient in the Colours step, and leave the building blocks out in Get file." },
      { text: "ui.js is version 4 too (nothing changed in it). Everything from earlier versions is unchanged." },
    ],
    highlights: [
      ["Gradients", "ui-bg-gradient, ui-text-gradient", "/components/utilities/gradients"],
      ["Building blocks", "ui-bg-linear-to-r ui-from-…", "/components/utilities/gradients"],
    ],
  },
  {
    v: 3,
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
      { text: "Everything from versions 1 and 2 is unchanged." },
    ],
    highlights: [
      ["Charts", "Line, column, bar", "/components/line-chart"],
      ["Segmented bar", "Instead of a pie", "/components/segmented-bar"],
      ["ui.js", "One script for all", "/components/whats-new#ui-js"],
    ],
  },
  {
    v: 2,
    date: "December 2026",
    title: "Select menu, Colour field and utilities",
    adds: "the Select menu, the Colour field and the utility classes",
    items: [
      { text: "Select menu: a dropdown with search, colour dots, groups and notes, built on a normal <select>.", href: "/components/select-menu", isNew: true },
      { text: "Colour field: a colour swatch with its hex code and your theme's colours.", href: "/components/colour-field", isNew: true },
      { text: "Utilities: background, text and border colours in every shade (your own colours too), text sizes, weights, corners, shadows and borders, with sm: to xxl: versions and hover: and focus: versions.", href: "/components/utilities", isNew: true },
      { text: "Theme Builder: choose which utilities go in your ui.css, with the size each one adds." },
      { text: "Everything from version 1 is unchanged." },
    ],
    highlights: [
      ["Select menu", "Search, dots, groups", "/components/select-menu"],
      ["Colour field", "Swatch and hex code", "/components/colour-field"],
      ["Utilities", "Shades, text, corners, md:", "/components/utilities"],
    ],
  },
  {
    v: 1,
    date: "2 December 2026",
    title: "First release",
    items: [{ text: "46 components for Bootstrap and Tailwind, as Blade and HTML. Your own colours and your own font came later in version 1 and need no new file." }],
  },
];

/** The version a ui.css was made with. Files made before versions were added are version 1. */
export function readVersion(css: string): number {
  const head = css.slice(0, 40_000);
  const v = head.match(/--ui-version:\s*(\d+)\s*;/)?.[1] ?? head.match(/^\/\*! ui\.css[^\n]*· version (\d+) ·/)?.[1];
  const n = v ? Number(v) : 1;
  return Number.isFinite(n) && n >= 1 && n < 1000 ? n : 1;
}
