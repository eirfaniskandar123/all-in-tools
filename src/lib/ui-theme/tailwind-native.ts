/**
 * Tailwind projects don't have Bootstrap's JavaScript, so the Tailwind versions of these examples
 * use what the browser already has: <details> for menus and accordions, <dialog> for pop-ups and
 * side panels, and a line of onclick for the phone menu and closing an alert.
 */
import { formatHtml } from "./format-html";
import { svg } from "./components/icons";
import { toTailwind, tw } from "./tailwind";

/** An icon with the Tailwind icon classes. */
const icon = (name: string) => svg(name, tw("ui-icon", "svg"));

/** The × button. Inside <form method="dialog"> it submits, which closes the dialog. */
const close = (type: "button" | "submit" = "button") =>
  `<button type="${type}" class="${tw("ui-btn ui-btn-ghost ui-btn-sm ui-btn-icon")}" aria-label="Close" title="Close">${icon("x")}</button>`;

const MENU_BOX = "min-w-48 p-1.5 font-ui text-ui-md text-ui-text bg-ui-bg border-ui border-ui-border rounded-ui-card shadow-ui-raised";
const MENU = `absolute left-0 top-full z-10 mt-1 ${MENU_BOX}`;
const MENU_END = `absolute right-0 top-full z-10 mt-1 ${MENU_BOX}`;
/** A menu item. Each kind gets one text colour, so no two colour classes compete. */
const ITEM_BASE = "flex w-full items-center gap-2 px-2.5 py-[.45rem] text-left no-underline rounded-[calc(var(--ui-radius)*.75)] focus-visible:outline-none focus-visible:ring-ui [&>svg]:size-[1.1em] [&>svg]:shrink-0";
const ITEM = `${ITEM_BASE} text-ui-text hover:bg-ui-surface [&>svg]:text-ui-muted`;
const DANGER_ITEM = `${ITEM_BASE} text-ui-danger-text hover:bg-ui-danger-tint [&>svg]:text-ui-danger-text`;
const CURRENT_ITEM = `${ITEM_BASE} font-medium text-ui-primary-text bg-ui-primary-tint [&>svg]:text-ui-primary-text`;
const SUMMARY = "list-none [&::-webkit-details-marker]:hidden";

const DIALOG = "m-auto w-[calc(100%-2rem)] max-w-md p-0 font-ui text-ui-text bg-ui-bg border-ui border-ui-border rounded-ui-card shadow-ui-raised backdrop:bg-black/50 open:animate-ui-enter";
const modal = (id: string, title: string, body: string, footer: string) =>
  `<dialog id="${id}" aria-labelledby="${id}-title" class="${DIALOG}">
  <div class="flex items-center gap-2 px-5 pt-5">
    <h2 id="${id}-title" class="m-0 text-lg font-ui-head tracking-ui">${title}</h2>
    <form method="dialog" class="ml-auto">${close("submit")}</form>
  </div>
  <div class="px-5 py-4">${body}</div>
  <div class="flex justify-end gap-2 px-5 pb-5">
    ${footer}
  </div>
</dialog>`;

const openButton = (id: string, classes: string, inner: string) => `<button type="button" class="${tw(classes)}" onclick="document.getElementById('${id}').showModal()">${inner}</button>`;

const accordion = (items: [string, string, string, boolean][]) =>
  `<div class="overflow-hidden text-ui-text bg-ui-bg border-ui border-ui-border rounded-ui-card">\n${items
    .map(
      ([id, title, body, open]) => `  <details id="${id}" class="group border-t-ui-min border-ui-border first:border-t-0"${open ? " open" : ""}>
    <summary class="${SUMMARY} flex cursor-pointer items-center justify-between gap-4 px-4 py-[calc(.875rem*var(--ui-space))] font-semibold hover:bg-ui-surface focus-visible:outline-none focus-visible:ring-ui">
      <h3 class="m-0 text-base font-semibold">${title}</h3>
      <svg class="size-[1.1em] shrink-0 text-ui-muted transition-transform duration-(--ui-base) ease-ui group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </summary>
    <div class="px-4 pb-[calc(1rem*var(--ui-space))] text-ui-muted">${body}</div>
  </details>`,
    )
    .join("\n")}\n</div>`;

const FAQ: [string, string, string, boolean][] = [
  ["faq-1", "When will my order ship?", "Orders placed before 3 pm ship the same day. Later orders ship the next working day.", true],
  ["faq-2", "Can I change my address?", "Yes, until the order ships. Open the order and choose Change address.", false],
  ["faq-3", "How do refunds work?", "Refunds go back to the card you paid with, within 5 working days.", false],
];

/** "component/example" → Tailwind HTML. */
export const NATIVE: Record<string, string> = {
  "dropdown/basic": `<details class="relative inline-block">
  <summary class="${SUMMARY} ${tw("ui-btn ui-btn-outline ui-btn-secondary ui-btn-sm")}">Actions${icon("chevron-down")}</summary>
  <div class="${MENU}">
    <a href="#" class="${ITEM}">${icon("pencil")}Edit</a>
    <a href="#" class="${ITEM}">${icon("copy")}Duplicate</a>
    <hr class="my-1 border-ui-border">
    <a href="#" class="${DANGER_ITEM}">${icon("trash-2")}Delete</a>
  </div>
</details>`,
  "dropdown/icon": `<details class="relative inline-block">
  <summary class="${SUMMARY} ${tw("ui-btn ui-btn-ghost ui-btn-icon")}" aria-label="More actions" title="More actions">${icon("ellipsis")}</summary>
  <div class="${MENU_END}">
    <a href="#" class="${ITEM}">Print</a>
    <a href="#" class="${ITEM}">Export as CSV</a>
  </div>
</details>`,
  "dropdown-item/basic": `<div class="${MENU_BOX}">
  <a href="/profile" class="${CURRENT_ITEM}" aria-current="true">${icon("user")}Profile</a>
  <a href="/settings" class="${ITEM}">${icon("settings")}Settings</a>
  <form method="POST" action="/logout" class="m-0">
    <input type="hidden" name="_token" value="…">
    <button type="submit" class="${ITEM}">${icon("log-out")}Log out</button>
  </form>
</div>`,
  "modal/basic": `${openButton("edit-address", "ui-btn", "Change address")}

${modal(
  "edit-address",
  "Delivery address",
  `
    <div class="${tw("ui-field")}">
      <label for="address" class="${tw("ui-label")}">Address</label>
      <input type="text" id="address" name="address" value="12 Jalan Bunga" class="${tw("ui-input", "input")}">
    </div>
  `,
  `<form method="dialog"><button class="${tw("ui-btn ui-btn-ghost")}">Cancel</button></form>
    <button type="submit" class="${tw("ui-btn")}">Save address</button>`,
)}`,
  "confirm-delete/basic": `${openButton("confirm-delete-1042", "ui-btn ui-btn-soft ui-btn-danger ui-btn-sm", `${icon("trash-2")}Delete`)}

${modal(
  "confirm-delete-1042",
  "Delete order #1042?",
  "Order #1042 and its 3 items will be deleted. You can't undo this.",
  `<form method="dialog"><button class="${tw("ui-btn ui-btn-ghost")}" autofocus>Keep it</button></form>
    <form method="POST" action="/orders/1042" class="m-0">
      <input type="hidden" name="_token" value="…">
      <input type="hidden" name="_method" value="DELETE">
      <button type="submit" class="${tw("ui-btn ui-btn-danger")}">Delete</button>
    </form>`,
)}`,
  "accordion/basic": accordion(FAQ),
  "accordion-item/form": accordion([
    [
      "acc-address",
      "Delivery address",
      `\n      <div class="${tw("ui-field")}">\n        <label for="address" class="${tw("ui-label")}">Address</label>\n        <input type="text" id="address" name="address" value="12 Jalan Bunga" class="${tw("ui-input", "input")}">\n      </div>\n    `,
      true,
    ],
    ["acc-payment", "Payment", "Card ending 4242", false],
  ]),
  "offcanvas/basic": `${openButton("filters", "ui-btn ui-btn-outline ui-btn-secondary", `${icon("sliders-horizontal")}Filters`)}

<dialog id="filters" aria-labelledby="filters-title" class="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-96 max-w-full p-0 font-ui text-ui-text bg-ui-bg border-l-ui border-ui-border shadow-ui-raised backdrop:bg-black/50">
  <div class="flex items-center gap-2 px-5 py-4 border-b-ui-min border-ui-border">
    <h2 id="filters-title" class="m-0 text-lg font-ui-head tracking-ui">Filters</h2>
    <form method="dialog" class="ml-auto">${close("submit")}</form>
  </div>
  <div class="p-5">…</div>
</dialog>`,
  "navbar/basic": `<nav class="py-2 font-ui text-ui-text bg-ui-bg border-b-ui-min border-ui-border">
  <div class="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-4">
    <a href="/" class="mr-4 py-1.25 text-xl leading-normal font-ui-head tracking-ui text-ui-text no-underline">Order desk</a>
    <button type="button" class="${tw("ui-btn ui-btn-ghost ui-btn-icon")} ml-auto md:hidden" aria-label="Open the menu" aria-controls="main-nav" aria-expanded="false"
      onclick="const m = document.getElementById('main-nav'); m.classList.toggle('hidden'); this.setAttribute('aria-expanded', !m.classList.contains('hidden'))">${icon("menu")}</button>
    <div id="main-nav" class="hidden w-full flex-col gap-2 py-2 md:flex md:w-auto md:flex-1 md:flex-row md:items-center md:py-0">
      <div class="flex flex-col gap-1 md:flex-row">
        <a href="/orders" class="${tw("ui-nav-link")}" aria-current="page">Orders</a>
        <a href="/customers" class="${tw("ui-nav-link")}">Customers</a>
        <a href="/reports" class="${tw("ui-nav-link")}">Reports</a>
      </div>
      <div class="flex items-center gap-2 md:ml-auto">
        <button type="button" class="${tw("ui-btn ui-btn-sm")}">${icon("plus")}New order</button>
      </div>
    </div>
  </div>
</nav>`,
  "alert/dismissible": `<div class="${tw("ui-alert ui-alert-success")}" role="status">
  ${icon("circle-check")}
  <div class="${tw("ui-alert-body")}">Your changes are saved.</div>
  ${close().replace("<button", `<button onclick="this.closest('[role=status]').remove()"`)}
</div>`,
};

/** Components whose Blade files use Bootstrap's JavaScript (and its CSS for showing and hiding), or load Bootstrap. */
export const NEEDS_BOOTSTRAP_JS = ["dropdown", "dropdown-item", "modal", "confirm-delete", "accordion", "accordion-item", "offcanvas", "navbar", "layout", "auth-layout"];

export type Framework = "bootstrap" | "tailwind";

/** The code an example shows for a framework and a code style. */
export function exampleSource(componentId: string, e: { id: string; html: string; blade: string }, fw: Framework, lang: "blade" | "html"): string {
  if (lang === "blade") return fw === "bootstrap" ? e.blade : toTailwind(e.blade);
  return fw === "bootstrap" ? e.html : (NATIVE[`${componentId}/${e.id}`] ?? toTailwind(e.html));
}

/** The code to show and copy: HTML laid out one element per line (buttons and icons are built as one line). */
export function exampleCode(componentId: string, e: { id: string; html: string; blade: string }, fw: Framework, lang: "blade" | "html"): string {
  const code = exampleSource(componentId, e, fw, lang);
  return lang === "html" ? formatHtml(code) : code;
}
