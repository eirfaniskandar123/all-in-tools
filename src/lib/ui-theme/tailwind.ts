/**
 * Turns the library's HTML (ui- classes and Bootstrap utilities) into Tailwind v4 HTML that uses
 * the tokens from the Tailwind ui.css (bg-ui-primary, rounded-ui, h-ui-md …). Each element's whole
 * class list is mapped together, because a button's look depends on its style and colour at once.
 * Components that need Bootstrap's JavaScript get hand-written native versions (see NATIVE).
 */
import { UI_COLORS, colorNameProblem } from "./settings";

const COLORS = UI_COLORS as readonly string[];
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
/** A built-in colour, or a name someone could give their own colour (ui-btn-accent). */
const isColor = (name: string) => COLORS.includes(name) || colorNameProblem(name) === null;

/** Bootstrap utilities used in the examples, and their Tailwind equivalents. */
const BS: Record<string, string> = {
  "d-flex": "flex",
  "d-grid": "grid",
  "d-inline-block": "inline-block",
  "d-block": "block",
  "d-none": "hidden",
  "d-sm-inline": "sm:inline",
  "d-md-none": "md:hidden",
  "d-md-flex": "md:flex",
  "flex-wrap": "flex-wrap",
  "flex-column": "flex-col",
  "flex-grow-1": "grow",
  "flex-shrink-0": "shrink-0",
  "align-items-center": "items-center",
  "align-items-start": "items-start",
  "justify-content-between": "justify-between",
  "justify-content-center": "justify-center",
  "gap-1": "gap-1",
  "gap-2": "gap-2",
  "gap-3": "gap-4",
  "gap-4": "gap-6",
  "h-100": "h-full",
  "w-100": "w-full",
  "m-0": "m-0",
  "mb-0": "mb-0",
  "mb-2": "mb-2",
  "mb-3": "mb-4",
  "mt-2": "mt-2",
  "ms-auto": "ml-auto",
  "me-auto": "mr-auto",
  "p-3": "p-4",
  "p-4": "p-6",
  "pb-2": "pb-2",
  "pb-md-0": "md:pb-0",
  "py-2": "py-2",
  "py-3": "py-4",
  "py-4": "py-6",
  "py-md-0": "md:py-0",
  "text-end": "text-right",
  "text-center": "text-center",
  "text-decoration-underline": "underline",
  "visually-hidden": "sr-only",
  "position-static": "static",
  container: "mx-auto w-full max-w-7xl px-4",
  // A static top bar (the page layout example). The phone menu version is in tailwind-native.ts.
  navbar: "flex items-center py-2",
  "navbar-expand-md": "",
  "navbar-brand": "mr-4 py-1.25 text-xl leading-normal font-ui-head tracking-ui text-ui-text no-underline",
  "navbar-nav": "flex gap-1",
  "container-fluid": "w-full px-4",
};

/** Layout helpers from ui.css. */
const HELPERS: Record<string, string> = {
  "ui-sr-only": "sr-only",
  "ui-stack": "grid gap-2",
  "ui-stack-xs": "grid gap-1",
  "ui-stack-lg": "grid gap-4",
  "ui-row": "flex flex-wrap items-center gap-2",
  "ui-row-lg": "flex flex-wrap gap-4",
  "ui-spread": "flex justify-between items-baseline gap-2",
  "ui-pager": "flex flex-wrap items-center justify-between gap-2",
  "ui-push": "ml-auto",
  "ui-grow": "flex-1 min-w-0",
  "ui-fixed": "shrink-0",
  "ui-fill": "h-full",
  "ui-flush": "m-0",
  "ui-main": "grid gap-4 w-full max-w-7xl mx-auto px-4 py-6",
  "ui-page-label": "hidden sm:inline",
};

const fs = (k: number) => `text-[calc(var(--ui-text-base)*${k})]`;

/** The chart colours in order, for the children of a legend, list or segmented bar: [&>:nth-child(1)…]:[--c:var(--ui-chart-1)]. */
const chartColours = (child: string) => [1, 2, 3, 4, 5, 6, 7, 8].map((k) => `[&>:nth-child(${k})${child}]:[--c:var(--ui-chart-${k})]`).join(" ");

/** One-to-one ui- classes. */
const STATIC: Record<string, string> = {
  "ui-chart": "flex flex-col gap-[calc(.625rem*var(--ui-space))] min-w-0 m-0 text-ui-text [&_table]:tabular-nums",
  "ui-chart-title": "flex flex-col m-0 font-ui-head leading-[1.3] tracking-ui [&>small]:text-[.8125em] [&>small]:font-normal [&>small]:tracking-normal [&>small]:text-ui-muted",
  "ui-chart-legend": `flex flex-wrap gap-x-3.5 gap-y-1 m-0 p-0 list-none text-[.8125rem] text-ui-muted [&>li]:inline-flex [&>li]:items-center [&>li]:gap-1.5 ${chartColours(">span:first-child")}`,
  "ui-chart-key": "flex-none size-2.5 rounded-[2px] bg-[var(--c,var(--ui-chart-1))]",
  "ui-seg-list": `flex flex-col m-0 p-0 list-none text-[.875rem] [&>li]:grid [&>li]:grid-cols-[auto_minmax(0,1fr)_auto_3.5em] [&>li]:items-center [&>li]:gap-2.5 [&>li]:py-[.45rem] [&>li]:border-t [&>li]:border-ui-border [&>li>:nth-child(n+3)]:text-right [&>li>:nth-child(n+3)]:tabular-nums [&>li>:nth-child(4)]:text-ui-muted ${chartColours(">span:first-child")}`,
  "ui-meters":
    "flex flex-col gap-[calc(.75rem*var(--ui-space))] m-0 p-0 list-none text-[.875rem] [&>li]:grid [&>li]:grid-cols-[minmax(5rem,10rem)_minmax(0,1fr)_auto] [&>li]:items-center [&>li]:gap-x-3.5 [&>li]:gap-y-1.5 max-[30rem]:[&>li]:grid-cols-[minmax(0,1fr)_auto] max-[30rem]:[&>li>div]:col-span-full max-[30rem]:[&>li>div]:row-start-2",
  "ui-meter": "[--c:var(--ui-primary)] h-2 overflow-hidden bg-[color-mix(in_srgb,var(--c)_16%,var(--ui-bg))] rounded-full [&>span]:block [&>span]:w-(--v) [&>span]:max-w-full [&>span]:h-full [&>span]:bg-(--c) [&>span]:rounded-[inherit]",
  "ui-meter-figure": "text-[.8125rem] text-right whitespace-nowrap text-ui-muted tabular-nums [&>b]:font-semibold [&>b]:text-ui-text",
  "ui-icon": "inline-block size-[1.25em] shrink-0 align-[-.25em]",
  "ui-card": "flex flex-col gap-ui-gap min-w-0 p-ui-card text-ui-text bg-ui-bg border-ui border-ui-card-edge rounded-ui-card shadow-ui",
  "ui-card-title": "m-0 text-[1.125em] font-ui-head leading-[1.3] tracking-ui",
  "ui-card-text": "m-0 text-ui-muted",
  "ui-card-header": "flex flex-wrap items-start justify-between gap-x-3 gap-y-2",
  "ui-card-footer": "flex flex-wrap items-center gap-2 mt-auto pt-[calc(.25rem*var(--ui-space))]",
  "ui-alert-body": "flex-1 min-w-0 [&>p]:m-0",
  "ui-alert-title": "m-0 mb-[.15em] font-semibold",
  "ui-field": "flex flex-col gap-1.5 min-w-0",
  "ui-label": `${fs(0.875)} font-semibold leading-[1.4] text-ui-text`,
  "ui-colour": "flex flex-wrap items-center gap-2 [&>input[type=text]]:flex-1 [&>input[type=text]]:min-w-28 [&>input[type=text]]:max-w-40 [&>input[type=text]]:font-mono",
  "ui-colour-swatch":
    "flex-none size-(--ui-h-md) p-[3px] bg-ui-field border-ui-min border-ui-border-strong rounded-ui cursor-pointer appearance-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-[calc(var(--ui-radius)-3px)] [&::-moz-color-swatch]:border-0 [&::-moz-color-swatch]:rounded-[calc(var(--ui-radius)-3px)] focus-visible:outline-none focus-visible:ring-ui",
  "ui-colour-swatches": "flex basis-full flex-wrap gap-1.5",
  "ui-colour-option": "size-6 p-0 border-0 rounded-full cursor-pointer shadow-[inset_0_0_0_1px_rgb(0_0_0/.12)] aria-pressed:shadow-[0_0_0_2px_var(--ui-bg),0_0_0_4px_var(--ui-text)] focus-visible:outline-none focus-visible:ring-ui",
  "ui-input-group": "flex items-stretch w-full [&>input]:flex-1 [&>input]:min-w-0 [&>input:not(:first-child)]:rounded-l-none [&>input:not(:last-child)]:rounded-r-none",
  "ui-input-addon": `flex items-center px-[.75em] ${fs(0.9375)} whitespace-nowrap text-ui-muted bg-ui-surface border-ui-min border-ui-border first:border-r-0 first:rounded-l-ui last:border-l-0 last:rounded-r-ui`,
  "ui-help": `m-0 ${fs(0.8125)} leading-[1.45] text-ui-muted`,
  "ui-error": `m-0 ${fs(0.8125)} leading-[1.45] font-medium text-ui-danger-text`,
  "ui-check": [
    `inline-flex items-start gap-[.6em] ${fs(0.9375)} leading-normal text-ui-text cursor-pointer`,
    "[&>input]:appearance-none [&>input]:shrink-0 [&>input]:m-0 [&>input]:mt-[.1875em] [&>input]:size-[1.125em] [&>input]:cursor-pointer",
    "[&>input]:bg-ui-bg [&>input]:bg-center [&>input]:bg-no-repeat [&>input]:bg-size-[.875em] [&>input]:border-ui-min [&>input]:border-ui-border-strong [&>input]:rounded-[min(var(--ui-radius),.3125em)] [&>input]:transition-ui",
    "[&>input[type=radio]]:rounded-full [&>input:checked]:bg-ui-primary [&>input:checked]:border-ui-primary [&>input[type=checkbox]:checked]:bg-(image:--ui-check-image)",
    "[&>input[type=radio]:checked]:bg-[radial-gradient(circle,var(--ui-primary-on)_0_30%,transparent_34%)] [&>input[type=radio]:checked]:bg-size-[100%]",
    "[&>input:focus-visible]:outline-none [&>input:focus-visible]:ring-ui [&>input:disabled]:opacity-ui-disabled",
    "[&>input:indeterminate]:bg-ui-primary [&>input:indeterminate]:border-ui-primary [&>input[type=checkbox]:indeterminate]:bg-(image:--ui-dash-image)",
  ].join(" "),
  "ui-switch": [
    `inline-flex items-center gap-[.6em] ${fs(0.9375)} leading-normal text-ui-text cursor-pointer`,
    "[&>input]:appearance-none [&>input]:shrink-0 [&>input]:m-0 [&>input]:w-[2.25em] [&>input]:h-[1.25em] [&>input]:rounded-full [&>input]:cursor-pointer [&>input]:transition-ui",
    "[&>input]:bg-ui-text/20 [&>input]:bg-[radial-gradient(circle_closest-side,#fff_78%,transparent_84%)] [&>input]:bg-size-[1.25em_1.25em] [&>input]:bg-position-[left_center] [&>input]:bg-no-repeat",
    "[&>input:checked]:bg-ui-primary [&>input:checked]:bg-position-[right_center] [&>input:focus-visible]:outline-none [&>input:focus-visible]:ring-ui",
  ].join(" "),
  "ui-progress-bar": "block h-full rounded-[inherit] bg-current transition-[width] duration-(--ui-slow) ease-ui",
  "ui-range": "block w-full my-2 accent-ui-primary cursor-pointer",
  "ui-search": "flex gap-2",
  "ui-search-field": "relative flex-1 min-w-0 [&>svg]:absolute [&>svg]:top-1/2 [&>svg]:left-[.75em] [&>svg]:size-[1.1em] [&>svg]:-translate-y-1/2 [&>svg]:text-ui-muted [&>svg]:pointer-events-none [&>input]:pl-[2.4em]",
  "ui-btn-group": "inline-flex align-middle [&>*]:rounded-none! [&>*:first-child]:rounded-l-ui! [&>*:last-child]:rounded-r-ui! [&>*+*]:-ml-[max(1px,var(--ui-bw))] [&>*:hover]:z-1 [&>*:focus-visible]:z-1 [&>[aria-pressed=true]]:z-1 [&>[aria-pressed=true]]:bg-ui-secondary-soft-hover [&>[aria-pressed=true]]:border-ui-pressed-edge",
  "ui-table-wrap": "overflow-x-auto bg-ui-bg border-ui border-ui-border rounded-ui-card",
  "ui-table-sort": "inline-flex items-center gap-1 no-underline cursor-pointer hover:text-ui-text [&>svg]:size-[1em]",
  "ui-table-empty": "px-4 py-10 text-center text-ui-muted",
  "ui-pagination": "flex flex-wrap items-center gap-1 m-0 p-0 list-none",
  // The data table (version 6).
  "ui-dt": "flex flex-col gap-[calc(.75rem*var(--ui-space))] min-w-0 [&_th[aria-sort]>a]:text-ui-text [&_th[aria-sort]>button]:text-ui-text",
  "ui-dt-toolbar": "flex flex-wrap items-center gap-2 m-0",
  "ui-dt-search": "relative flex-[1_1_14rem] min-w-0 max-w-88 [&>svg]:absolute [&>svg]:top-1/2 [&>svg]:left-[.75em] [&>svg]:size-[1.1em] [&>svg]:-translate-y-1/2 [&>svg]:text-ui-muted [&>svg]:pointer-events-none [&>input]:pl-[2.4em]",
  "ui-dt-actions": "flex flex-wrap gap-2 ml-auto",
  "ui-dt-pop": `absolute z-1000 top-[calc(100%+.25rem)] left-0 box-border min-w-48 p-1.5 ${fs(0.9375)} text-left whitespace-normal text-ui-text bg-ui-bg border-ui border-ui-border rounded-ui-card shadow-ui-raised [&>hr]:my-1 [&>hr]:border-0 [&>hr]:border-t [&>hr]:border-ui-border [&>hr]:opacity-100`,
  "ui-dt-options": "grid gap-1.5 min-w-0 mx-0 mt-0 mb-2 px-1.5 py-1 border-0 [&>legend]:float-none [&>legend]:w-auto [&>legend]:m-0 [&>legend]:mb-0.5 [&>legend]:p-0 [&>legend]:text-[.8125em] [&>legend]:font-medium [&>legend]:leading-normal [&>legend]:text-ui-muted",
  "ui-dt-count": "inline-grid place-items-center min-w-5 h-5 px-[.3rem] text-[.75rem] font-semibold leading-none text-ui-primary-text bg-ui-primary/14 rounded-full",
  "ui-dt-chips": `flex flex-wrap items-center gap-1.5 ${fs(0.8125)}`,
  "ui-chip": "inline-flex items-center gap-1 py-0.5 pr-1 pl-2.5 text-ui-text bg-ui-surface border border-ui-border rounded-full [&>b]:font-semibold [&>a]:inline-grid [&>a]:place-items-center [&>a]:size-5 [&>a]:p-0 [&>a]:text-ui-muted [&>a]:no-underline [&>a]:rounded-full [&>a:hover]:text-ui-text [&>a:hover]:bg-ui-border [&>a:focus-visible]:outline-none [&>a:focus-visible]:ring-ui [&_svg]:size-3",
  "ui-dt-clear": "font-medium text-ui-primary-text no-underline hover:underline",
  "ui-dt-bulk": `flex flex-wrap items-center gap-2 m-0 py-1.5 pr-1.5 pl-3.5 ${fs(0.9375)} bg-[color-mix(in_srgb,var(--ui-primary)_8%,var(--ui-bg))] border border-[color-mix(in_srgb,var(--ui-primary)_35%,var(--ui-border))] rounded-ui`,
  "ui-dt-selected": "mr-auto font-semibold",
  "ui-dt-foot": `flex flex-wrap items-center gap-x-4 gap-y-2 ${fs(0.875)} text-ui-muted tabular-nums [&>nav]:ml-auto`,
  "ui-dt-info": "m-0",
  "ui-dt-per": "inline-flex items-center gap-2 whitespace-nowrap [&>select]:w-auto",
  "ui-num": "text-right! whitespace-nowrap tabular-nums",
  "ui-cell-check": "w-10 pr-0!",
  "ui-cell-actions": "w-[1%] whitespace-nowrap text-right!",
  "ui-person": "flex items-center gap-2.5 min-w-0 text-left [&>span:first-child]:flex-none",
  "ui-person-text": "flex flex-col min-w-0 leading-[1.3] [&>b]:overflow-hidden [&>b]:font-medium [&>b]:whitespace-nowrap [&>b]:text-ellipsis [&>small]:overflow-hidden [&>small]:text-[.8125em] [&>small]:whitespace-nowrap [&>small]:text-ellipsis [&>small]:text-ui-muted",
  "ui-page-n": "max-sm:hidden",
  "ui-page-count": "hidden max-sm:inline-flex! items-center px-2 text-ui-sm whitespace-nowrap text-ui-muted tabular-nums",
  "ui-breadcrumb": `flex flex-wrap items-center gap-1.5 m-0 p-0 list-none ${fs(0.875)} text-ui-muted [&_li+li]:before:mr-1.5 [&_li+li]:before:text-ui-border-strong [&_li+li]:before:content-['/'] [&_a]:text-ui-muted [&_a]:no-underline [&_a:hover]:text-ui-text [&_a:hover]:underline [&_[aria-current=page]]:font-medium [&_[aria-current=page]]:text-ui-text`,
  "ui-tab": `block px-3.5 py-[.55rem] ${fs(0.9375)} font-medium whitespace-nowrap text-ui-muted no-underline border-b-2 border-transparent -mb-[max(1px,var(--ui-bw))] transition-ui hover:text-ui-text focus-visible:outline-none focus-visible:ring-ui focus-visible:rounded-ui aria-[current=page]:text-ui-primary-text aria-[current=page]:border-ui-primary`,
  "ui-nav-link": `flex items-center gap-[.55rem] px-3 py-[.45rem] ${fs(0.9375)} font-medium text-ui-muted no-underline rounded-ui transition-ui hover:text-ui-text hover:bg-ui-surface focus-visible:outline-none focus-visible:ring-ui aria-[current=page]:text-ui-primary-text aria-[current=page]:bg-ui-primary/10 [&>svg]:size-[1.1em] [&>svg]:shrink-0`,
  "ui-sidebar": "flex flex-col gap-0.5 p-3 bg-ui-bg border-ui border-ui-border rounded-ui-card",
  "ui-sidebar-title": "mx-3 mt-2 mb-1 text-[.75rem] font-semibold tracking-wider uppercase text-ui-muted",
  "ui-steps": `flex flex-wrap items-center gap-2 m-0 p-0 list-none ${fs(0.9375)} text-ui-muted`,
  "ui-step-num": "grid place-items-center shrink-0 size-7 text-[.8125rem] font-semibold bg-ui-bg border-ui-min border-ui-border-strong rounded-full [&>svg]:size-4",
  "ui-page-header": "flex flex-wrap items-end justify-between gap-4 mb-6",
  "ui-page-title": "m-0 text-[calc(var(--ui-text-base)*1.75)] font-ui-head leading-[1.2] tracking-ui text-ui-text",
  "ui-page-text": "mt-1 mb-0 text-ui-muted",
  "ui-page-actions": "flex flex-wrap gap-2",
  "ui-stat-label": `m-0 ${fs(0.875)} text-ui-muted`,
  "ui-stat-value": "m-0 text-[calc(var(--ui-text-base)*1.75)] font-ui-head leading-[1.15] tracking-ui tabular-nums",
  "ui-details": `m-0 ${fs(0.9375)} [&_dt]:font-normal [&_dt]:text-ui-muted [&_dd]:m-0 [&_dd]:text-ui-text`,
  "ui-details-row": "grid gap-x-6 gap-y-0.5 py-2.5 border-t border-ui-border first:pt-0 first:border-t-0 sm:grid-cols-[minmax(8rem,1fr)_2fr]",
  "ui-list": "flex flex-col m-0 p-0 overflow-hidden list-none bg-ui-bg border-ui border-ui-border rounded-ui-card",
  "ui-timeline": "m-0 p-0 list-none",
  "ui-timeline-item": "relative pb-5 pl-7 last:pb-0 before:absolute before:top-[1.35rem] before:bottom-[.15rem] before:left-[.4375rem] before:w-0.5 before:bg-ui-border before:content-[''] last:before:hidden",
  "ui-timeline-head": "flex flex-wrap justify-between gap-x-4 gap-y-1",
  "ui-timeline-title": "font-semibold",
  "ui-timeline-time": `m-0 ${fs(0.875)} text-ui-muted`,
  "ui-timeline-text": `m-0 ${fs(0.875)} text-ui-muted`,
  "ui-empty": "flex flex-col items-center gap-2 px-4 py-12 text-center text-ui-text [border-width:max(1px,var(--ui-bw))] border-dashed border-ui-border-strong rounded-ui-card",
  "ui-empty-icon": "grid place-items-center size-12 mb-1 text-ui-muted bg-ui-surface rounded-full [&>svg]:size-6",
  "ui-empty-title": "m-0 text-[1.0625em] font-semibold leading-[1.2]",
  "ui-empty-text": "max-w-[38ch] m-0 mb-2 text-ui-muted",
  "ui-avatar-group": "inline-flex [&>*+*]:-ml-2 [&>*+*]:ring-2 [&>*+*]:ring-ui-bg",
  "ui-toasts": "fixed right-4 bottom-4 z-[1090] flex flex-col gap-2 max-w-[calc(100vw-2rem)]",
  "ui-toast-body": "flex-1 min-w-0 self-center",
  "ui-shell": "min-h-screen font-ui text-ui-text bg-ui-surface",
  "ui-auth": "grid place-items-center min-h-screen px-4 py-8 font-ui text-ui-text bg-ui-surface",
  "ui-auth-box": "grid gap-4 w-full max-w-[26rem]",
  "ui-auth-brand": "text-xl font-ui-head tracking-ui text-center text-ui-text no-underline",
  "ui-auth-foot": `m-0 ${fs(0.875)} text-center text-ui-muted`,
  "ui-text-muted": "text-ui-muted",
  "ui-navbar": "font-ui text-ui-text bg-ui-bg border-b-ui-min border-ui-border",
};

/** The colour a component asks for: "danger", or "primary" with a shade like 700. */
function colorIn(list: string[], prefix: string, fallback = "primary"): { c: string; shade?: number; explicit: boolean } {
  for (const cls of list) {
    const m = cls.match(new RegExp(`^${prefix}-([a-z][a-z0-9-]*)$`));
    if (!m) continue;
    const shaded = m[1].match(/^(.+)-(\d+)$/);
    if (shaded && SHADES.includes(Number(shaded[2])) && isColor(shaded[1])) return { c: shaded[1], shade: Number(shaded[2]), explicit: true };
    if (isColor(m[1])) return { c: m[1], explicit: true };
  }
  return { c: fallback, explicit: false };
}

const BTN_BASE =
  "inline-flex items-center justify-center gap-[.5em] whitespace-nowrap align-middle cursor-pointer select-none font-ui font-semibold leading-none no-underline rounded-ui transition-ui focus-visible:outline-none focus-visible:ring-ui active:press-ui disabled:pointer-events-none disabled:opacity-ui-disabled disabled:shadow-none aria-disabled:pointer-events-none aria-disabled:opacity-ui-disabled aria-disabled:shadow-none aria-busy:pointer-events-none [&>svg]:size-[1.15em] [&>svg]:shrink-0";
const BREAKPOINT_ALIASES: Record<string, string> = { sm: "sm", md: "md", lg: "lg", xl: "xl", xxl: "2xl" };

function button(list: string[]): string[] {
  const has = (c: string) => list.includes(c);
  const variant = (["soft", "outline", "ghost", "link"] as const).find((v) => has(`ui-btn-${v}`)) ?? "solid";
  const { c, shade, explicit } = colorIn(list, "ui-btn");
  const size = has("ui-btn-sm") ? "sm" : has("ui-btn-lg") ? "lg" : "md";
  const icon = has("ui-btn-icon");
  let baseCls = has("ui-btn-block") ? BTN_BASE.replace("inline-flex", "flex w-full") : BTN_BASE;
  if (variant === "link") baseCls = baseCls.replace(" no-underline", "");
  const out = [baseCls];
  if (variant === "link") out.push(`text-ui-${size} h-auto p-0`);
  else {
    out.push(`h-ui-${size}`, icon ? "aspect-square px-0" : `px-ui-pad-${size}`, `text-ui-${size}`);
    for (const cls of list) {
      const m = cls.match(/^(sm|md|lg|xl|xxl):ui-btn-(sm|md|lg)$/);
      if (m) {
        const bp = BREAKPOINT_ALIASES[m[1]];
        out.push(`${bp}:h-ui-${m[2]}`, `${bp}:text-ui-${m[2]}`);
        if (!icon) out.push(`${bp}:px-ui-pad-${m[2]}`);
      }
      if (cls.match(/^(sm|md|lg|xl|xxl):ui-btn-block$/)) out.push(`${BREAKPOINT_ALIASES[cls.split(":")[0]]}:flex ${BREAKPOINT_ALIASES[cls.split(":")[0]]}:w-full`);
    }
  }
  const fill = shade ? `ui-${c}-${shade}` : `ui-${c}`;
  const hover = shade ? `ui-${c}-${SHADES[Math.min(SHADES.length - 1, SHADES.indexOf(shade) + 1)]}` : `ui-${c}-hover`;
  const on = shade ? `text-ui-on-${c}-${shade}` : `text-ui-on-${c}`;
  if (variant === "solid") out.push(`border-ui border-ui-btn-edge bg-${fill} ${on} shadow-ui-sm hover:bg-${hover}`);
  if (variant === "soft") out.push(`border-ui border-ui-btn-edge bg-ui-${c}-soft text-ui-${c}-text hover:bg-ui-${c}-soft-hover`);
  if (variant === "outline") out.push(`border-ui-min border-ui-${c}-line bg-transparent text-ui-${c}-text hover:bg-ui-${c}-tint`);
  if (variant === "ghost") out.push(explicit ? `border-ui border-transparent bg-transparent text-ui-${c}-text hover:bg-ui-${c}-tint` : "border-ui border-transparent bg-transparent text-ui-text hover:bg-ui-hover");
  if (variant === "link") out.push(`border-ui border-transparent bg-transparent text-ui-${c}-text underline underline-offset-[.2em] hover:decoration-2`);
  return out;
}

function badge(list: string[]): string[] {
  const has = (c: string) => list.includes(c);
  const { c } = colorIn(list.filter((x) => !["ui-badge-solid", "ui-badge-outline", "ui-badge-dot"].includes(x)), "ui-badge");
  const out = ["inline-flex items-center gap-[.35em] whitespace-nowrap align-middle font-ui font-semibold text-[.75em] leading-tight px-[.6em] py-[.2em] rounded-ui-badge"];
  if (has("ui-badge-solid")) out.push(`border-ui border-transparent bg-ui-${c} text-ui-on-${c}`);
  else if (has("ui-badge-outline")) out.push(`border-ui-min border-ui-${c}-line bg-transparent text-ui-${c}-text`);
  else out.push(`border-ui border-transparent bg-ui-${c}-soft text-ui-${c}-text`);
  if (has("ui-badge-dot")) out.push(`before:size-[.5em] before:rounded-full before:bg-ui-${c} before:content-['']`);
  return out;
}

/** Map one element's classes. `tag` and `attrs` help with inputs, fields and links. */
export function convertClasses(list: string[], tag = "div", attrs = ""): string[] {
  const has = (c: string) => list.includes(c);
  const out: string[] = [];
  const done = new Set<string>();
  const take = (...cls: string[]) => cls.forEach((c) => done.add(c));

  if (has("ui-btn")) {
    out.push(...button(list));
    take(...list.filter((x) => /^([a-z]+:)?ui-btn/.test(x)));
  }
  if (has("ui-badge")) {
    out.push(...badge(list));
    take(...list.filter((x) => x.startsWith("ui-badge")));
  }
  if (has("ui-alert")) {
    const { c } = colorIn(list, "ui-alert", "info");
    out.push(
      `flex items-start gap-[.75em] px-[calc(1rem*var(--ui-space))] py-[calc(.875rem*var(--ui-space))] ${fs(0.9375)} leading-normal text-ui-text bg-ui-${c}-wash border-ui-min border-ui-${c}-edge rounded-ui animate-ui-enter [&>svg]:size-[1.25em] [&>svg]:shrink-0 [&>svg]:mt-[.1em] [&>svg]:text-ui-${c}-text [&>button]:text-ui-${c}-text [&>button:hover]:bg-ui-${c}-tint`,
    );
    take(...list.filter((x) => /^ui-alert(-[a-z]+)?$/.test(x) && x !== "ui-alert-body" && x !== "ui-alert-title"));
  }
  if (has("ui-seg")) {
    // Each part grows by its --v; a share is hidden when its part is too narrow for it.
    out.push(
      has("ui-seg-thin")
        ? "flex gap-0.5 h-2 [&>*]:flex-[var(--v,1)_1_0] [&>*]:min-w-0 [&>*]:bg-(--c) [&>:first-child]:rounded-l-full [&>:last-child]:rounded-r-full"
        : "flex gap-0.5 h-7 [&>*]:flex [&>*]:items-center [&>*]:flex-[var(--v,1)_1_0] [&>*]:min-w-0 [&>*>*]:px-2 [&>*]:overflow-hidden [&>*]:text-xs [&>*]:font-semibold [&>*]:leading-none [&>*]:whitespace-nowrap [&>*]:text-white [&>:nth-child(4)]:text-[#0b0b0b] [&>*]:bg-(--c) [&>*]:rounded-[4px] [&>*]:@container [&>*>*]:@max-[2.75rem]:hidden",
      chartColours(""),
    );
    take("ui-seg", "ui-seg-thin");
  }
  if (has("ui-sparkline")) {
    out.push(has("ui-sparkline-wide") ? "block w-full h-10 [&>svg]:block" : "inline-block flex-none w-24 h-8 align-middle [&>svg]:block");
    take("ui-sparkline", "ui-sparkline-wide");
  }
  if (has("ui-progress")) {
    const { c } = colorIn(list, "ui-progress");
    out.push(`block w-full h-2 overflow-hidden rounded-full bg-ui-text/10 text-ui-${c}`);
    take(...list.filter((x) => /^ui-progress(-[a-z]+)?$/.test(x) && x !== "ui-progress-bar"));
  }
  if (has("ui-avatar")) {
    const { c } = colorIn(list.filter((x) => !["ui-avatar-sm", "ui-avatar-lg", "ui-avatar-group"].includes(x)), "ui-avatar");
    const size = has("ui-avatar-sm") ? "size-8 text-[.75rem]" : has("ui-avatar-lg") ? "size-14 text-[1.125rem]" : "size-10 text-[.875rem]";
    out.push(`inline-grid place-items-center shrink-0 ${size} overflow-hidden font-semibold align-middle object-cover rounded-full bg-[color-mix(in_srgb,var(--ui-${c})_var(--ui-soft-hover),var(--ui-bg))] text-ui-${c}-text`);
    take(...list.filter((x) => x.startsWith("ui-avatar") && x !== "ui-avatar-group"));
  }
  if (has("ui-toast")) {
    const { c } = colorIn(list, "ui-toast");
    out.push(
      `flex items-start gap-[.75em] w-88 max-w-full py-3 pr-3 pl-4 ${fs(0.9375)} leading-[1.45] text-ui-text bg-ui-bg border-ui border-ui-border rounded-ui-card shadow-ui-raised animate-ui-enter [&>svg]:size-[1.25em] [&>svg]:shrink-0 [&>svg]:mt-[.1em] [&>svg]:text-ui-${c}-text [&>button]:text-ui-muted`,
    );
    take(...list.filter((x) => /^ui-toast(-[a-z]+)?$/.test(x) && x !== "ui-toast-body"));
  }
  if (has("ui-timeline-dot")) {
    const { c } = colorIn(list, "ui-timeline-dot");
    out.push(`absolute top-[.3rem] left-0 size-4 bg-ui-bg border-[3px] border-ui-${c} rounded-full`);
    take(...list.filter((x) => x.startsWith("ui-timeline-dot")));
  }
  if (has("ui-spinner")) {
    out.push(`inline-block ${has("ui-spinner-lg") ? "size-8 border-[.2rem]" : "size-[1em] border-[.15em]"} shrink-0 align-[-.125em] rounded-full border-current border-r-transparent animate-spin [animation-duration:.7s] motion-reduce:[animation-duration:1.6s]`);
    take("ui-spinner", "ui-spinner-lg");
  }
  if (has("ui-input")) {
    const invalid = has("is-invalid");
    out.push(
      `block w-full m-0 font-ui ${has("ui-input-sm") ? "text-ui-sm" : has("ui-input-lg") ? "text-ui-lg" : "text-ui-base"} text-ui-text bg-ui-field border-ui-min rounded-ui shadow-none appearance-none transition-ui placeholder:text-ui-muted focus:outline-none focus:bg-ui-bg disabled:opacity-ui-disabled disabled:cursor-not-allowed ${invalid ? "border-ui-danger focus:border-ui-danger focus:ring-ui-danger" : "border-ui-field-edge focus:border-ui-primary focus:ring-ui-field"}`,
    );
    if (tag === "textarea") out.push("h-auto min-h-[calc(var(--ui-h-md)*2.4)] px-[.75em] py-[.55em] leading-normal resize-y");
    else if (tag === "select") out.push(has("ui-input-sm") ? "h-ui-sm" : has("ui-input-lg") ? "h-ui-lg" : "h-ui-md", "pl-[.75em] pr-[2.25em] leading-normal bg-(image:--ui-chevron-image) bg-no-repeat bg-position-[right_.75em_center] bg-size-[1em]");
    else if (/type="file"/.test(attrs))
      out.push("h-auto p-0 leading-[calc(var(--ui-h-md)-2px)] cursor-pointer file:h-[calc(var(--ui-h-md)-2px)] file:mr-3 file:px-3.5 file:font-medium file:text-ui-text file:bg-ui-surface file:border-0 file:border-r file:border-ui-border file:cursor-pointer");
    else out.push("px-[.75em] leading-normal", has("ui-input-sm") ? "h-ui-sm" : has("ui-input-lg") ? "h-ui-lg" : "h-ui-md");
    take("ui-input", "ui-input-sm", "ui-input-lg", "is-invalid");
  }
  if (has("is-invalid") && !done.has("is-invalid")) {
    out.push("border-ui-danger!");
    take("is-invalid");
  }
  if (has("ui-field") && tag === "fieldset") out.push("m-0 p-0 border-0");
  if (has("ui-label") && tag === "legend") out.push("float-none w-auto p-0 mb-1");
  if (has("ui-card-link")) {
    out.push("no-underline cursor-pointer transition-[transform,box-shadow] duration-(--ui-base) ease-ui hover:-translate-y-(--ui-lift) hover:shadow-ui-raised hover:text-ui-text focus-visible:outline-none focus-visible:ring-ui");
    take("ui-card-link");
  }
  if (has("ui-table")) {
    // Compact rows and the sticky header change the base padding and border model, so they're chosen here, not added on top.
    const compact = has("ui-table-compact");
    const sticky = has("ui-table-sticky");
    out.push(
      `w-full m-0 ${sticky ? "border-separate border-spacing-0 [&>thead>tr>th]:sticky [&>thead>tr>th]:top-0 [&>thead>tr>th]:z-2" : "border-collapse"} ${fs(0.9375)} text-ui-text [&_th]:px-4 ${compact ? "[&_th]:py-[.4375rem]" : "[&_th]:py-2.5"} [&_th]:text-[.875em] [&_th]:font-medium [&_th]:text-left [&_th]:whitespace-nowrap [&_th]:text-ui-muted [&_th]:bg-ui-surface [&_th]:border-b-ui-min [&_th]:border-ui-border [&_td]:px-4 ${compact ? "[&_td]:py-[calc(.4375rem*var(--ui-space))]" : "[&_td]:py-[calc(.75rem*var(--ui-space))]"} [&_td]:align-middle [&_td]:border-t [&_td]:border-ui-border [&_tbody_tr:first-child_td]:border-t-0 [&_tbody_tr[aria-selected=true]]:bg-ui-primary/[.07]`,
    );
    if (has("ui-table-hover")) out.push("[&_tbody_tr:hover]:bg-ui-text/[.03]");
    if (has("ui-table-striped")) out.push("[&_tbody_tr:nth-child(even)]:bg-ui-text/[.025]");
    take("ui-table", "ui-table-hover", "ui-table-striped", "ui-table-compact", "ui-table-sticky");
  }
  if (has("ui-dt-menu")) {
    // A <details> menu; the end one opens to the left.
    out.push("relative inline-block [&>summary]:list-none [&>summary::-webkit-details-marker]:hidden", has("ui-dt-menu-end") ? "[&>div]:left-auto [&>div]:right-0" : "");
    take("ui-dt-menu", "ui-dt-menu-end");
  }
  if (has("ui-dt-item")) {
    const base = "flex w-full items-center gap-[.55rem] box-border px-2.5 py-[.45rem] [font:inherit] text-left no-underline bg-transparent border-0 rounded-[calc(var(--ui-radius)*.75)] cursor-pointer focus-visible:outline-none focus-visible:ring-ui [&>svg]:size-[1.1em] [&>svg]:shrink-0";
    out.push(base, has("ui-dt-item-danger") ? "text-ui-danger-text hover:text-ui-danger-text hover:bg-ui-danger/10 [&>svg]:text-ui-danger-text" : "text-ui-text hover:text-ui-text hover:bg-ui-surface [&>svg]:text-ui-muted");
    take("ui-dt-item", "ui-dt-item-danger");
  }
  if (has("ui-page")) {
    out.push(
      `inline-flex items-center justify-center gap-1 min-w-ui-sm h-ui-sm px-[.55rem] text-ui-sm font-medium ${has("ui-page-gap") ? "text-ui-muted" : "text-ui-text"} no-underline rounded-ui transition-ui hover:bg-ui-surface focus-visible:outline-none focus-visible:ring-ui aria-[current=page]:bg-ui-primary aria-[current=page]:text-ui-on-primary aria-disabled:opacity-ui-disabled aria-disabled:pointer-events-none [&>svg]:size-[1em]`,
    );
    take("ui-page", "ui-page-gap");
  }
  if (has("ui-tabs")) {
    out.push(
      has("ui-tabs-pills")
        ? "inline-flex max-w-full gap-1 p-1 m-0 overflow-x-auto bg-ui-surface rounded-[calc(var(--ui-radius)+4px)] [&>a]:m-0 [&>a]:px-[.8rem] [&>a]:py-[.4rem] [&>a]:border-0 [&>a]:rounded-ui [&>a[aria-current=page]]:bg-ui-bg [&>a[aria-current=page]]:text-ui-text [&>a[aria-current=page]]:shadow-ui-sm"
        : "flex gap-1 m-0 p-0 overflow-x-auto list-none border-b-ui-min border-ui-border",
    );
    take("ui-tabs", "ui-tabs-pills");
  }
  if (has("ui-step")) {
    const done = has("is-done");
    out.push(
      `flex items-center gap-2 aria-[current=step]:text-ui-text aria-[current=step]:font-semibold aria-[current=step]:[&>span:first-child]:bg-ui-primary aria-[current=step]:[&>span:first-child]:border-ui-primary aria-[current=step]:[&>span:first-child]:text-ui-on-primary${done ? " text-ui-text [&>span:first-child]:bg-ui-primary [&>span:first-child]:border-ui-primary [&>span:first-child]:text-ui-on-primary" : ""}`,
    );
    take("ui-step", "is-done");
  }
  if (has("ui-step-line")) {
    out.push(`flex-[1_1_1.5rem] min-w-4 h-[max(1px,var(--ui-bw))] ${has("is-done") ? "bg-ui-primary" : "bg-ui-border"}`);
    take("ui-step-line", "is-done");
  }
  if (has("ui-stat-change")) {
    out.push(`inline-flex items-center gap-1 ${fs(0.8125)} font-semibold ${has("ui-stat-down") ? "text-ui-danger-text" : "text-ui-success-text"} [&>svg]:size-[1em]`);
    take("ui-stat-change", "ui-stat-down");
  }
  if (has("ui-list-item")) {
    out.push(`flex items-center gap-3 px-4 py-[calc(.75rem*var(--ui-space))] text-ui-text no-underline border-t border-ui-border first:border-t-0 transition-ui [&[aria-current]]:font-medium [&[aria-current]]:text-ui-primary-text [&[aria-current]]:bg-ui-primary-tint [&>svg]:size-[1.15em] [&>svg]:shrink-0 [&>svg]:text-ui-muted`);
    if (tag === "a") out.push("hover:bg-ui-surface");
    take("ui-list-item");
  }
  if (has("ui-skeleton")) {
    out.push(`block bg-ui-text/9 animate-ui-pulse motion-reduce:animate-none ${has("ui-skeleton-circle") ? "size-10 rounded-full" : "h-[.75em] rounded-[calc(var(--ui-radius)*.5)]"}`);
    take("ui-skeleton", "ui-skeleton-circle");
  }
  if (has("ui-tooltip")) {
    const bottom = has("ui-tooltip-bottom");
    out.push(
      `relative inline-flex after:absolute ${bottom ? "after:top-[calc(100%+8px)] after:-translate-y-1" : "after:bottom-[calc(100%+8px)] after:translate-y-1"} after:left-1/2 after:z-[1070] after:-translate-x-1/2 after:px-[.55rem] after:py-[.3rem] after:font-ui after:text-xs after:font-medium after:leading-tight after:whitespace-nowrap after:text-ui-bg after:bg-ui-text after:rounded-[calc(var(--ui-radius)*.75)] after:shadow-ui after:opacity-0 after:pointer-events-none after:transition-ui after:content-[attr(data-tooltip)] hover:after:opacity-100 hover:after:translate-y-0 focus-within:after:opacity-100 focus-within:after:translate-y-0`,
    );
    take("ui-tooltip", "ui-tooltip-bottom");
  }
  if (has("ui-divider")) {
    out.push(tag === "hr" ? "block h-px my-6 bg-ui-border border-0" : "flex items-center gap-3 my-6 text-[.8125rem] text-ui-muted before:h-px before:flex-1 before:bg-ui-border before:content-[''] after:h-px after:flex-1 after:bg-ui-border after:content-['']");
    take("ui-divider");
  }

  // Bootstrap's grid: a row is a 12-column grid, columns span 12 on phones.
  if (has("row")) {
    out.push("grid grid-cols-12");
    const g = list.find((x) => /^g-\d$/.test(x));
    out.push({ "g-1": "gap-1", "g-2": "gap-2", "g-3": "gap-4", "g-4": "gap-6", "g-5": "gap-12" }[g ?? "g-3"] ?? "gap-4");
    take("row", ...(g ? [g] : []));
  }
  const cols = list.filter((x) => /^col(-(sm|md|lg|xl|xxl))?(-\d+)?$/.test(x));
  if (cols.length) {
    out.push("col-span-12");
    for (const col of cols) {
      const m = col.match(/^col(?:-(sm|md|lg|xl|xxl))?(?:-(\d+))?$/)!;
      if (m[2]) out.push(m[1] ? `${BREAKPOINT_ALIASES[m[1]]}:col-span-${m[2]}` : `col-span-${m[2]}`);
    }
    take(...cols);
  }

  for (const cls of list) {
    if (done.has(cls)) continue;
    const m = cls.match(/^ui-text-([a-z][a-z0-9-]*)$/);
    if (m && isColor(m[1])) out.push(`text-ui-${m[1]}-text`);
    else if (STATIC[cls]) out.push(STATIC[cls]);
    else if (HELPERS[cls]) out.push(HELPERS[cls]);
    else if (cls in BS) out.push(BS[cls]);
    else out.push(cls); // not ours: keep it (a test checks nothing ui- or Bootstrap is left)
  }
  return [...new Set(out.join(" ").split(/\s+/).filter(Boolean))];
}

/** Rewrite every class attribute in a piece of HTML (or Blade). */
export function toTailwind(html: string): string {
  // A Blade echo in an attribute ({{ $order->id }}) can hold a ">", which doesn't end the tag.
  return html.replace(/<([a-zA-Z][\w.-]*)((?:\{\{[\s\S]*?\}\}|[^>])*?)\sclass="([^"]*)"((?:\{\{[\s\S]*?\}\}|[^>])*)/g, (_, tag: string, before: string, cls: string, after: string) => {
    const list = cls.split(/\s+/).filter(Boolean);
    return `<${tag}${before} class="${convertClasses(list, tag.toLowerCase(), `${before} ${after}`).join(" ")}"${after}`;
  });
}

/** Tailwind classes for one set of ui- classes, e.g. tw("ui-btn ui-btn-soft"). */
export const tw = (classes: string, tag = "div") => convertClasses(classes.split(/\s+/), tag).join(" ");
