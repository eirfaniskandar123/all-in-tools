import { svg } from "./icons";
import { esc, type UiComponent, type UiExample } from "./types";

/** One button in an example, described once and written as both HTML and Blade. */
export interface Btn {
  label: string;
  variant?: "solid" | "soft" | "outline" | "ghost" | "link";
  /** A colour name or a shade, e.g. "danger" or "primary-700". */
  color?: string;
  size?: "sm" | "md" | "lg";
  /** Size from the md screen width up. */
  sizeMd?: "sm" | "md" | "lg";
  icon?: string;
  iconEnd?: boolean;
  iconOnly?: boolean;
  loading?: boolean;
  disabled?: boolean;
  block?: boolean;
  href?: string;
  type?: "submit";
  /** Extra HTML attributes, e.g. data-bs-toggle="modal" (written the same in HTML and Blade). */
  attrs?: string;
}

export function btnClasses(b: Btn): string {
  const c = ["ui-btn"];
  if (b.variant && b.variant !== "solid") c.push(`ui-btn-${b.variant}`);
  if (b.color && b.color !== "primary") c.push(`ui-btn-${b.color}`);
  if (b.size && b.size !== "md") c.push(`ui-btn-${b.size}`);
  if (b.sizeMd) c.push(`md:ui-btn-${b.sizeMd}`);
  if (b.iconOnly) c.push("ui-btn-icon");
  if (b.block) c.push("ui-btn-block");
  return c.join(" ");
}

export function btnHtml(b: Btn): string {
  const ic = b.loading ? '<span class="ui-spinner" aria-hidden="true"></span>' : b.icon ? svg(b.icon) : "";
  const text = esc(b.label);
  const inner = b.iconOnly ? ic : b.iconEnd ? `${text}${ic}` : `${ic}${text}`;
  const label = b.iconOnly ? ` aria-label="${esc(b.label)}" title="${esc(b.label)}"` : "";
  const extra = b.attrs ? ` ${b.attrs}` : "";
  if (b.href) return `<a href="${b.href}" class="${btnClasses(b)}"${label}${extra}>${inner}</a>`;
  const state = `${b.loading ? ' disabled aria-busy="true"' : ""}${b.disabled ? " disabled" : ""}`;
  return `<button type="${b.type ?? "button"}" class="${btnClasses(b)}"${label}${state}${extra}>${inner}</button>`;
}

export function btnBlade(b: Btn): string {
  const at: string[] = [];
  if (b.variant && b.variant !== "solid") at.push(`variant="${b.variant}"`);
  if (b.color && b.color !== "primary") at.push(`color="${b.color}"`);
  if (b.size && b.size !== "md") at.push(`size="${b.size}"`);
  if (b.sizeMd) at.push(`size-md="${b.sizeMd}"`);
  if (b.icon) at.push(`icon="${b.icon}"`);
  if (b.iconEnd) at.push('icon-position="end"');
  if (b.href) at.push(`href="${b.href}"`);
  if (b.type) at.push(`type="${b.type}"`);
  if (b.loading) at.push("loading");
  if (b.disabled) at.push("disabled");
  if (b.block) at.push("block");
  if (b.attrs) at.push(b.attrs);
  if (b.iconOnly) return `<x-pt.button ${[...at, `label="${b.label}"`].join(" ")} />`;
  return `<x-pt.button${at.length ? ` ${at.join(" ")}` : ""}>${b.label}</x-pt.button>`;
}

/** An example made of a row (or column) of buttons. */
export function btnExample(id: string, title: string, text: string, buttons: Btn[], opts: { column?: boolean } = {}): UiExample {
  const html = buttons.map(btnHtml);
  return {
    id,
    title,
    text,
    column: opts.column,
    blade: buttons.map(btnBlade).join("\n"),
    html: opts.column
      ? `<div class="d-grid gap-2" style="max-width: 20rem">\n${html.map((h) => `  ${h}`).join("\n")}\n</div>`
      : `<div class="d-flex flex-wrap align-items-center gap-2">\n${html.map((h) => `  ${h}`).join("\n")}\n</div>`,
  };
}

export const ICON: UiComponent = {
  id: "icon",
  name: "Icon",
  group: "display",
  tag: "x-pt.icon",
  lede: "A Lucide icon drawn as inline SVG, so it takes the text colour and size around it. Each icon you use is one small file in resources/views/icons, which you save once.",
  examples: [
    {
      id: "basic",
      title: "Icons in text",
      text: 'Icons are <b>1.25em</b>, so they grow with the text. They take the text colour: add <code>ui-text-success</code> or any colour class.',
      blade: `<p><x-pt.icon name="package" /> 3 items in this order</p>\n<p class="ui-text-success"><x-pt.icon name="circle-check" /> Paid</p>\n<p class="ui-text-danger"><x-pt.icon name="circle-alert" label="Problem" /> Payment failed</p>`,
      html: `<p>${svg("package")} 3 items in this order</p>\n<p class="ui-text-success">${svg("circle-check")} Paid</p>\n<p class="ui-text-danger"><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Problem">${svg("circle-alert").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg> Payment failed</p>`,
    },
  ],
  options: [
    ["name", "required", "The icon's name, like check or trash-2. Its file must be in resources/views/icons."],
    ["size", "1.25em", "A size in px, like 16 or 24. Without it the icon follows the text size."],
    ["stroke", "2", "Line thickness, like 1.5 or 2.5."],
    ["label", "none", "Say what the icon means, when there's no text next to it that says so. Without a label the icon is hidden from screen readers."],
  ],
  a11y: [
    "Icons next to text are decorative, so they're hidden from screen readers (aria-hidden).",
    "An icon that means something on its own needs a <code>label</code>: it gets role=\"img\" and an aria-label.",
  ],
  source: `{{-- Icon: <x-pt.icon name="check" />. Save each icon you use as resources/views/icons/{name}.blade.php
     (copy it from the Icons page). Docs: /components/icon --}}
@props(['name', 'size' => null, 'stroke' => 2, 'label' => null])

<svg {{ $attributes->merge(['class' => 'ui-icon']) }}
    @if ($size) width="{{ $size }}" height="{{ $size }}" @endif
    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{{ $stroke }}"
    stroke-linecap="round" stroke-linejoin="round"
    @if ($label) role="img" aria-label="{{ $label }}" @else aria-hidden="true" @endif>
    @include('icons.' . $name)
</svg>
`,
};

export const BUTTON: UiComponent = {
  id: "button",
  name: "Button",
  group: "actions",
  tag: "x-pt.button",
  lede: "Buttons and links that look like buttons. Five styles, any colour or shade in your theme, three sizes, icons and a loading state.",
  uses: ["icon"],
  examples: [
    btnExample("styles", "Styles", "Five styles, from loud to quiet. Use <b>solid</b> for the main action on a page, <b>soft</b> or <b>outline</b> next to it, <b>ghost</b> in toolbars and tables, and <b>link</b> inside text.", [
      { label: "Solid" },
      { label: "Soft", variant: "soft" },
      { label: "Outline", variant: "outline" },
      { label: "Ghost", variant: "ghost" },
      { label: "Link", variant: "link" },
    ]),
    btnExample("colours", "Colours", "Any colour in your theme. Use <code>danger</code> for actions that delete.", [
      { label: "Primary" },
      { label: "Secondary", color: "secondary" },
      { label: "Success", color: "success" },
      { label: "Warning", color: "warning" },
      { label: "Danger", color: "danger" },
      { label: "Info", color: "info" },
    ]),
    btnExample("colours-styles", "Colours with other styles", "Every style works with every colour.", [
      { label: "Archive", variant: "soft", color: "secondary" },
      { label: "Approve", variant: "soft", color: "success" },
      { label: "Delete", variant: "outline", color: "danger" },
      { label: "Cancel", variant: "ghost", color: "danger" },
    ]),
    btnExample("shades", "Shades", 'Each colour comes in shades from 50 to 950, like Tailwind. Use a darker shade for a stronger button: <code>color="primary-700"</code>.', [
      { label: "400", color: "primary-400" },
      { label: "500", color: "primary-500" },
      { label: "600", color: "primary-600" },
      { label: "700", color: "primary-700" },
      { label: "800", color: "primary-800" },
    ]),
    btnExample("sizes", "Sizes", "<code>sm</code> for tables and toolbars, the normal size for forms, <code>lg</code> for the main call to action.", [
      { label: "Small", size: "sm" },
      { label: "Normal" },
      { label: "Large", size: "lg" },
    ]),
    btnExample("responsive", "Size by screen width", 'Small on phones, large from tablets up: <code>size="sm" size-md="lg"</code>. Also <code>size-sm</code>, <code>size-lg</code> and <code>size-xl</code>.', [
      { label: "New order", size: "sm", sizeMd: "lg", icon: "plus" },
    ]),
    btnExample("icons", "With an icon", 'Give it an <code>icon</code> name. It goes before the text, or after it with <code>icon-position="end"</code>.', [
      { label: "New order", icon: "plus" },
      { label: "Send", icon: "send", variant: "soft" },
      { label: "Next step", icon: "arrow-right", iconEnd: true, variant: "outline" },
      { label: "Download", icon: "download", variant: "ghost" },
    ]),
    btnExample("icon-only", "Icon only", "For small actions in tables and toolbars. A <code>label</code> is required: screen readers read it, and it shows as a tooltip.", [
      { label: "Edit", icon: "pencil", iconOnly: true, variant: "ghost" },
      { label: "Delete", icon: "trash-2", iconOnly: true, variant: "soft", color: "danger" },
      { label: "More", icon: "ellipsis", iconOnly: true, variant: "outline", size: "sm" },
      { label: "Add", icon: "plus", iconOnly: true },
    ]),
    btnExample("loading", "Loading and disabled", "<code>loading</code> shows a spinner and stops double clicks while a form sends. <code>disabled</code> when the action isn't available yet.", [
      { label: "Saving…", loading: true },
      { label: "Paying…", loading: true, variant: "soft", color: "success" },
      { label: "Not available", disabled: true, variant: "outline" },
    ]),
    btnExample("block", "Full width", "<code>block</code> fills its box. Good on phones and in narrow cards, like a login form.", [
      { label: "Log in", block: true, type: "submit" },
      { label: "Create an account", block: true, variant: "ghost" },
    ], { column: true }),
    btnExample("link", "As a link", "With <code>href</code> it becomes an <code>&lt;a&gt;</code> that looks like a button. Use it when the button opens another page.", [
      { label: "View all orders", href: "/orders", icon: "arrow-right", iconEnd: true, variant: "outline" },
      { label: "Back", href: "/orders", icon: "arrow-left", variant: "ghost" },
    ]),
  ],
  options: [
    ["variant", "solid", "solid, soft, outline, ghost or link."],
    ["color", "primary", "primary, secondary, success, danger, warning, info, or a shade like primary-700."],
    ["size", "normal", "sm or lg."],
    ["size-sm, size-md, size-lg, size-xl", "none", "The size from that screen width up, e.g. size-md=\"lg\"."],
    ["icon", "none", "An icon name, like plus. Needs x-pt.icon and the icon's file."],
    ["icon-position", "start", "end puts the icon after the text."],
    ["label", "none", "Text for screen readers when the button only has an icon. Required then."],
    ["href", "none", "Makes it a link (<a>) that looks like a button."],
    ["type", "button", 'Use type="submit" for the button that sends a form.'],
    ["loading", "false", "Shows a spinner, and the button can't be clicked again."],
    ["block", "false", "As wide as its box."],
  ],
  a11y: [
    "It's a real <code>&lt;button&gt;</code> (or <code>&lt;a&gt;</code> with href), so Tab, Enter and Space work.",
    "The focus ring shows for keyboard users only, in your theme's ring colour.",
    "Loading buttons are disabled with <code>aria-busy=\"true\"</code>, so screen readers know something is happening.",
    "Icon-only buttons need a <code>label</code>; it becomes the aria-label and the tooltip.",
  ],
  source: `{{-- Button: <x-pt.button>Save</x-pt.button>. Needs ui.css; icons need x-pt.icon. Docs: /components/button --}}
@props([
    'variant' => 'solid',      // solid, soft, outline, ghost, link
    'color' => 'primary',      // a colour or a shade, e.g. danger or primary-700
    'size' => null,            // sm or lg
    'sizeSm' => null,          // the size from each screen width up
    'sizeMd' => null,
    'sizeLg' => null,
    'sizeXl' => null,
    'icon' => null,            // an icon name, e.g. plus
    'iconPosition' => 'start', // start or end
    'label' => null,           // required when there's only an icon
    'href' => null,
    'type' => 'button',
    'loading' => false,
    'block' => false,
])

@php
    $iconOnly = $icon && $slot->isEmpty();
    $classes = ['ui-btn'];
    if ($variant !== 'solid') $classes[] = 'ui-btn-' . $variant;
    if ($color !== 'primary') $classes[] = 'ui-btn-' . $color;
    if ($size && $size !== 'md') $classes[] = 'ui-btn-' . $size;
    foreach (['sm' => $sizeSm, 'md' => $sizeMd, 'lg' => $sizeLg, 'xl' => $sizeXl] as $from => $s) {
        if ($s) $classes[] = $from . ':ui-btn-' . $s;
    }
    if ($iconOnly) $classes[] = 'ui-btn-icon';
    if ($block) $classes[] = 'ui-btn-block';
    $class = implode(' ', $classes);
@endphp

@if ($href)
<a href="{{ $href }}" @if ($label) aria-label="{{ $label }}" title="{{ $label }}" @endif {{ $attributes->merge(['class' => $class]) }}>
@else
<button type="{{ $type }}" @if ($label) aria-label="{{ $label }}" title="{{ $label }}" @endif @if ($loading) disabled aria-busy="true" @endif {{ $attributes->merge(['class' => $class]) }}>
@endif
    @if ($loading)
        <span class="ui-spinner" aria-hidden="true"></span>
    @elseif ($icon && $iconPosition !== 'end')
        <x-pt.icon :name="$icon" />
    @endif
    {{ $slot }}
    @if ($icon && $iconPosition === 'end' && ! $loading)
        <x-pt.icon :name="$icon" />
    @endif
@if ($href)
</a>
@else
</button>
@endif
`,
  usage: `<x-pt.button href="{{ route('orders.create') }}" icon="plus">New order</x-pt.button>

<form method="POST" action="{{ route('orders.destroy', $order) }}">
    @csrf @method('DELETE')
    <x-pt.button type="submit" variant="soft" color="danger" icon="trash-2" label="Delete order {{ $order->number }}" />
</form>`,
};
