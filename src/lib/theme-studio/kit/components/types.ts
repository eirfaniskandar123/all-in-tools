/**
 * The component library that ships in the kit: Blade components for Laravel, HTML snippets for plain sites.
 * Components only use Bootstrap classes and CSS variables, never colours or sizes, so they follow the theme.
 */

export type Category = "actions" | "forms" | "display" | "navigation" | "feedback" | "layout";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "actions", label: "Actions" },
  { id: "forms", label: "Form inputs" },
  { id: "display", label: "Data display" },
  { id: "navigation", label: "Navigation" },
  { id: "feedback", label: "Feedback" },
  { id: "layout", label: "Layout" },
];

export interface Example {
  title: string;
  /** One line under the title. */
  note?: string;
  /** The Blade code people copy. It also runs on /styleguide unless `live` is given. */
  blade: string;
  /** The same thing as plain Bootstrap HTML: the preview, the HTML snippet and styleguide.html. */
  html: string;
  /** Blade that runs on /styleguide instead of `blade`, when `blade` needs data from a real page. */
  live?: string;
}

export interface KitComponent {
  id: string;
  name: string;
  /** Blade tag, e.g. x-ui.button */
  tag: string;
  category: Category;
  desc: string;
  /** Description for plain HTML sites (no Laravel features). */
  htmlDesc?: string;
  /** [option, default, what it does] */
  props: [string, string, string][];
  /** Examples, given the theme's colour names. */
  examples: (colors: string[]) => Example[];
  /** A real page example with controller data (shown, never run). */
  usage?: string;
  /** resources/views/components/ui/{id}.blade.php */
  source: string;
  /** Left out of template projects (they keep the template's own layout). */
  layoutOnly?: boolean;
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

/** A label + control + error + hint block, the way the form components render it. */
export function fieldHtml(o: { id: string; label?: string; control: string; help?: string; error?: string; prefix?: string; suffix?: string }) {
  const L: string[] = ['<div class="mb-3">'];
  if (o.label) L.push(`  <label for="${o.id}" class="form-label">${o.label}</label>`);
  const err = o.error ? `\n  <div class="invalid-feedback">${o.error}</div>` : "";
  if (o.prefix || o.suffix) {
    L.push('  <div class="input-group has-validation">');
    if (o.prefix) L.push(`    <span class="input-group-text">${o.prefix}</span>`);
    L.push(`    ${o.control}`);
    if (o.suffix) L.push(`    <span class="input-group-text">${o.suffix}</span>`);
    if (o.error) L.push(`    <div class="invalid-feedback">${o.error}</div>`);
    L.push("  </div>");
  } else L.push(`  ${o.control}${err}`);
  if (o.help) L.push(`  <div class="form-text">${o.help}</div>`);
  L.push("</div>");
  return L.join("\n");
}
