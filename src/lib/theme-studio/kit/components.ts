/**
 * The component library that ships in the kit: Blade components for Laravel, HTML snippets for plain sites.
 * Components only use Bootstrap classes and CSS variables, never colours or sizes, so they follow the theme.
 */

export interface KitComponent {
  id: string;
  name: string;
  /** Blade tag, e.g. x-ui.button */
  tag: string;
  desc: string;
  /** Description for plain HTML sites (no Laravel features). */
  htmlDesc?: string;
  props: [string, string, string][];
  /** How to use it in a Blade page. */
  usage: string;
  /** Rendered HTML: the preview, the HTML snippet and the plain-HTML style guide. Gets the theme's colour names. */
  html: (colors: string[]) => string;
  /** A live example for the Blade style guide. null = described only. */
  live: ((colors: string[]) => string) | null;
  /** resources/views/components/ui/{id}.blade.php */
  source: string;
  /** Left out of template projects (they keep the template's own layout). */
  layoutOnly?: boolean;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

export const COMPONENTS: KitComponent[] = [
  {
    id: "button",
    name: "Button",
    tag: "x-ui.button",
    desc: "Buttons and links that look like buttons. The colour, corners and padding come from your theme.",
    props: [
      ["variant", "primary", "Any colour in your theme: primary, secondary, success, warning, danger, info, or one you added."],
      ["outline", "false", "Add outline for an outlined button."],
      ["size", "none", "sm for small, lg for large."],
      ["href", "none", "Give it a link and it becomes an <a> that looks like a button."],
      ["type", "button", 'Use type="submit" for the button that sends a form.'],
    ],
    usage: `<x-ui.button type="submit">Save order</x-ui.button>

<x-ui.button variant="secondary" outline href="{{ route('orders.index') }}">
    Cancel
</x-ui.button>

<x-ui.button variant="danger" size="sm">Delete</x-ui.button>`,
    html: (colors) => `<div class="d-flex flex-wrap gap-2 align-items-center">
${colors.map((c) => `  <button type="button" class="btn btn-${c}">${cap(c)}</button>`).join("\n")}
</div>
<div class="d-flex flex-wrap gap-2 align-items-center mt-3">
  <a href="#" class="btn btn-outline-primary">Outline</a>
  <button type="button" class="btn btn-primary btn-sm">Small</button>
  <button type="button" class="btn btn-primary btn-lg">Large</button>
</div>`,
    live: (colors) => `<div class="d-flex flex-wrap gap-2 align-items-center">
${colors.map((c) => `    <x-ui.button variant="${c}">${cap(c)}</x-ui.button>`).join("\n")}
</div>
<div class="d-flex flex-wrap gap-2 align-items-center mt-3">
    <x-ui.button outline href="#">Outline</x-ui.button>
    <x-ui.button size="sm">Small</x-ui.button>
    <x-ui.button size="lg">Large</x-ui.button>
</div>`,
    source: `{{-- Button. See /styleguide for examples. --}}
@props([
    'variant' => 'primary',
    'outline' => false,
    'size' => null,
    'href' => null,
    'type' => 'button',
])

@php
    $classes = 'btn btn-' . ($outline ? 'outline-' : '') . $variant . ($size ? ' btn-' . $size : '');
@endphp

@if ($href)
    <a href="{{ $href }}" {{ $attributes->merge(['class' => $classes]) }}>{{ $slot }}</a>
@else
    <button type="{{ $type }}" {{ $attributes->merge(['class' => $classes]) }}>{{ $slot }}</button>
@endif
`,
  },
  {
    id: "input",
    name: "Text field",
    tag: "x-ui.input",
    desc: "A label and a field that work with Laravel validation. It keeps what the user typed after an error and shows the error message under the field, so you don't write old() or @error yourself.",
    htmlDesc: "A label and a field. Add is-invalid to the input and fill in the message to show an error.",
    props: [
      ["name", "required", "The field name. Also used for the id, old() and the error message."],
      ["label", "none", "Text above the field."],
      ["type", "text", "text, email, password, number, date…"],
      ["value", "none", 'Starting value, for edit forms: :value="$order->email".'],
      ["help", "none", "Small grey hint under the field."],
    ],
    usage: `<x-ui.input name="name" label="Name" />

<x-ui.input name="email" label="Email" type="email"
    help="We send the receipt here." />

<x-ui.input name="email" label="Email" :value="$order->email" />`,
    html: () => `<div class="mb-3">
  <label for="name" class="form-label">Name</label>
  <input type="text" id="name" name="name" value="Aisyah Rahman" class="form-control">
</div>
<div class="mb-3">
  <label for="email" class="form-label">Email</label>
  <input type="email" id="email" name="email" value="aisyah@" class="form-control is-invalid">
  <div class="invalid-feedback">The email field must be a valid email address.</div>
  <div class="form-text">We send the receipt here.</div>
</div>`,
    live: () => `<x-ui.input name="pt_name" label="Name" value="Aisyah Rahman" />
<x-ui.input name="pt_email" label="Email" type="email" help="We send the receipt here." />`,
    source: `{{-- Text field with label and validation. See /styleguide for examples. --}}
@props(['name', 'label' => null, 'type' => 'text', 'value' => null, 'help' => null])

<div class="mb-3">
    @if ($label)
        <label for="{{ $name }}" class="form-label">{{ $label }}</label>
    @endif
    <input type="{{ $type }}" id="{{ $name }}" name="{{ $name }}" value="{{ old($name, $value) }}"
        {{ $attributes->class(['form-control', 'is-invalid' => $errors->has($name)]) }}>
    @error($name)
        <div class="invalid-feedback">{{ $message }}</div>
    @enderror
    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
</div>
`,
  },
  {
    id: "select",
    name: "Dropdown",
    tag: "x-ui.select",
    desc: "A dropdown list with a label. Pass the choices as an array. It remembers the choice after a validation error.",
    htmlDesc: "A dropdown list with a label.",
    props: [
      ["name", "required", "The field name."],
      ["label", "none", "Text above the dropdown."],
      ["options", "[]", "Choices as value => text, for example ['paid' => 'Paid']."],
      ["value", "none", "The choice selected at the start."],
      ["placeholder", "none", 'An empty first choice, like "Choose a status".'],
    ],
    usage: `<x-ui.select name="status" label="Status"
    :options="['pending' => 'Pending', 'paid' => 'Paid', 'shipped' => 'Shipped']"
    placeholder="Choose a status" />`,
    html: () => `<div class="mb-3">
  <label for="status" class="form-label">Status</label>
  <select id="status" name="status" class="form-select">
    <option value="">Choose a status</option>
    <option value="pending">Pending</option>
    <option value="paid" selected>Paid</option>
    <option value="shipped">Shipped</option>
  </select>
</div>`,
    live: () => `<x-ui.select name="pt_status" label="Status" :options="['pending' => 'Pending', 'paid' => 'Paid', 'shipped' => 'Shipped']" value="paid" placeholder="Choose a status" />`,
    source: `{{-- Dropdown with label and validation. See /styleguide for examples. --}}
@props(['name', 'label' => null, 'options' => [], 'value' => null, 'placeholder' => null])

<div class="mb-3">
    @if ($label)
        <label for="{{ $name }}" class="form-label">{{ $label }}</label>
    @endif
    <select id="{{ $name }}" name="{{ $name }}"
        {{ $attributes->class(['form-select', 'is-invalid' => $errors->has($name)]) }}>
        @if ($placeholder)
            <option value="">{{ $placeholder }}</option>
        @endif
        @foreach ($options as $key => $text)
            <option value="{{ $key }}" @selected(old($name, $value) == $key)>{{ $text }}</option>
        @endforeach
    </select>
    @error($name)
        <div class="invalid-feedback">{{ $message }}</div>
    @enderror
</div>
`,
  },
  {
    id: "card",
    name: "Card",
    tag: "x-ui.card",
    desc: "A box for a group of content, with an optional title and footer. Corners, outline, shadow and padding come from your theme.",
    props: [
      ["title", "none", "Heading at the top of the card."],
      ["footer", "slot", "Put buttons in <x-slot:footer> to show them at the bottom."],
    ],
    usage: `<x-ui.card title="Customer">
    <x-ui.input name="name" label="Name" />
    <x-ui.input name="email" label="Email" type="email" />

    <x-slot:footer>
        <x-ui.button type="submit">Save order</x-ui.button>
    </x-slot>
</x-ui.card>`,
    html: () => `<div class="card" style="max-width:420px">
  <div class="card-header bg-transparent fw-semibold">Customer</div>
  <div class="card-body">
    <p class="mb-1">Aisyah Rahman</p>
    <p class="text-body-secondary mb-0">aisyah@example.com</p>
  </div>
  <div class="card-footer bg-transparent">
    <button type="button" class="btn btn-primary btn-sm">Edit customer</button>
  </div>
</div>`,
    live: () => `<x-ui.card title="Customer" style="max-width: 420px">
    <p class="mb-1">Aisyah Rahman</p>
    <p class="text-body-secondary mb-0">aisyah@example.com</p>
    <x-slot:footer>
        <x-ui.button size="sm">Edit customer</x-ui.button>
    </x-slot>
</x-ui.card>`,
    source: `{{-- Card. See /styleguide for examples. --}}
@props(['title' => null])

<div {{ $attributes->merge(['class' => 'card']) }}>
    @if ($title)
        <div class="card-header bg-transparent fw-semibold">{{ $title }}</div>
    @endif
    <div class="card-body">
        {{ $slot }}
    </div>
    @isset($footer)
        <div class="card-footer bg-transparent">{{ $footer }}</div>
    @endisset
</div>
`,
  },
  {
    id: "alert",
    name: "Alert",
    tag: "x-ui.alert",
    desc: "A message box. Leave it empty and it shows your flash message from the controller, for example return back()->with('success', 'Order saved.'). The page layout already includes one for success and one for errors.",
    htmlDesc: "A message box for success, warning and error messages, with an optional close button.",
    props: [
      ["type", "success", 'success, danger, warning, info, or any colour in your theme. type="danger" shows session(\'error\').'],
      ["dismissible", "true", "Shows a close button."],
    ],
    usage: `{{-- In your controller --}}
return redirect()->route('orders.index')->with('success', 'Order #1042 was saved.');

{{-- In the page (the layout already has these two) --}}
<x-ui.alert type="success" />
<x-ui.alert type="danger" />

{{-- Or with your own text --}}
<x-ui.alert type="warning">Stock is low for 3 items.</x-ui.alert>`,
    html: () => `<div class="alert alert-success alert-dismissible fade show" role="alert">
  Order #1042 was saved.
  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
</div>
<div class="alert alert-warning mb-0" role="alert">Stock is low for 3 items.</div>`,
    live: () => `<x-ui.alert type="success">Order #1042 was saved.</x-ui.alert>
<x-ui.alert type="warning" :dismissible="false">Stock is low for 3 items.</x-ui.alert>`,
    source: `{{-- Alert. Left empty, it shows the flash message from the session. --}}
@props(['type' => 'success', 'dismissible' => true])

@php
    $key = $type === 'danger' ? 'error' : $type;
    $text = $slot->isEmpty() ? session($key) : $slot;
@endphp

@if ($text)
    <div role="alert" {{ $attributes->class(['alert', 'alert-' . $type, 'alert-dismissible fade show' => $dismissible]) }}>
        {{ $text }}
        @if ($dismissible)
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        @endif
    </div>
@endif
`,
  },
  {
    id: "badge",
    name: "Badge",
    tag: "x-ui.badge",
    desc: "A small label for a status or a count. The text colour is picked for you so it stays readable.",
    props: [
      ["color", "primary", "Any colour in your theme."],
      ["pill", "false", "Force fully round ends, whatever the theme says."],
    ],
    usage: `<x-ui.badge color="success">Paid</x-ui.badge>
<x-ui.badge color="warning">Pending</x-ui.badge>
<x-ui.badge :color="$order->is_paid ? 'success' : 'warning'">
    {{ $order->status }}
</x-ui.badge>`,
    html: (colors) => `<div class="d-flex flex-wrap gap-2">
${colors.map((c) => `  <span class="badge text-bg-${c}">${cap(c)}</span>`).join("\n")}
</div>`,
    live: (colors) => `<div class="d-flex flex-wrap gap-2">
${colors.map((c) => `    <x-ui.badge color="${c}">${cap(c)}</x-ui.badge>`).join("\n")}
</div>`,
    source: `{{-- Badge. See /styleguide for examples. --}}
@props(['color' => 'primary', 'pill' => false])

<span {{ $attributes->class(['badge', 'text-bg-' . $color, 'rounded-pill' => $pill]) }}>{{ $slot }}</span>
`,
  },
  {
    id: "table",
    name: "Table",
    tag: "x-ui.table",
    desc: "A table that scrolls sideways on phones instead of breaking the page. Give it the column names, then loop over your rows.",
    props: [["headers", "[]", "Column names, for example ['Order', 'Status', 'Total']."]],
    usage: `<x-ui.card title="Recent orders">
    <x-ui.table :headers="['Order', 'Customer', 'Status', 'Total']">
        @foreach ($orders as $order)
            <tr>
                <td>#{{ $order->id }}</td>
                <td>{{ $order->customer_name }}</td>
                <td><x-ui.badge color="success">{{ $order->status }}</x-ui.badge></td>
                <td>{{ number_format($order->total, 2) }}</td>
            </tr>
        @endforeach
    </x-ui.table>
</x-ui.card>`,
    html: () => `<div class="card">
  <div class="table-responsive">
    <table class="table align-middle mb-0">
      <thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col">Total</th></tr></thead>
      <tbody>
        <tr><td>#1041</td><td>Aisyah Rahman</td><td><span class="badge text-bg-success">Paid</span></td><td>128.00</td></tr>
        <tr><td>#1040</td><td>Daniel Lim</td><td><span class="badge text-bg-warning">Pending</span></td><td>64.50</td></tr>
      </tbody>
    </table>
  </div>
</div>`,
    live: () => `<div class="card">
    <x-ui.table :headers="['Order', 'Customer', 'Status', 'Total']">
        <tr><td>#1041</td><td>Aisyah Rahman</td><td><x-ui.badge color="success">Paid</x-ui.badge></td><td>128.00</td></tr>
        <tr><td>#1040</td><td>Daniel Lim</td><td><x-ui.badge color="warning">Pending</x-ui.badge></td><td>64.50</td></tr>
    </x-ui.table>
</div>`,
    source: `{{-- Table. See /styleguide for examples. --}}
@props(['headers' => []])

<div class="table-responsive">
    <table {{ $attributes->merge(['class' => 'table align-middle mb-0']) }}>
        @if ($headers)
            <thead>
                <tr>
                    @foreach ($headers as $header)
                        <th scope="col">{{ $header }}</th>
                    @endforeach
                </tr>
            </thead>
        @endif
        <tbody>
            {{ $slot }}
        </tbody>
    </table>
</div>
`,
  },
  {
    id: "modal",
    name: "Pop-up (modal)",
    tag: "x-ui.modal",
    desc: "A pop-up window, for example to confirm a delete. Open it from any button with data-bs-toggle and data-bs-target.",
    props: [
      ["id", "required", 'A unique name. The button that opens it uses the same name: data-bs-target="#delete-order".'],
      ["title", "required", "Heading of the pop-up."],
      ["footer", "slot", "Buttons at the bottom, in <x-slot:footer>."],
    ],
    usage: `<x-ui.button variant="danger" data-bs-toggle="modal" data-bs-target="#delete-order">
    Delete
</x-ui.button>

<x-ui.modal id="delete-order" title="Delete order #1039?">
    The customer was already refunded. This can't be undone.

    <x-slot:footer>
        <x-ui.button variant="secondary" outline data-bs-dismiss="modal">Keep it</x-ui.button>
        <form method="POST" action="{{ route('orders.destroy', $order) }}">
            @csrf
            @method('DELETE')
            <x-ui.button variant="danger" type="submit">Delete</x-ui.button>
        </form>
    </x-slot>
</x-ui.modal>`,
    html: () => `<div class="modal position-static d-block" tabindex="-1">
  <div class="modal-dialog m-0">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title h5">Delete order #1039?</h2>
        <button type="button" class="btn-close" aria-label="Close"></button>
      </div>
      <div class="modal-body">The customer was already refunded. This can't be undone.</div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary">Keep it</button>
        <button type="button" class="btn btn-danger">Delete</button>
      </div>
    </div>
  </div>
</div>`,
    live: () => `<x-ui.button variant="danger" data-bs-toggle="modal" data-bs-target="#pt-demo-modal">Open the pop-up</x-ui.button>

<x-ui.modal id="pt-demo-modal" title="Delete order #1039?">
    The customer was already refunded. This can't be undone.
    <x-slot:footer>
        <x-ui.button variant="secondary" outline data-bs-dismiss="modal">Keep it</x-ui.button>
        <x-ui.button variant="danger" data-bs-dismiss="modal">Delete</x-ui.button>
    </x-slot>
</x-ui.modal>`,
    source: `{{-- Pop-up. See /styleguide for examples. --}}
@props(['id', 'title'])

<div class="modal fade" id="{{ $id }}" tabindex="-1" aria-labelledby="{{ $id }}-title" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h2 class="modal-title h5" id="{{ $id }}-title">{{ $title }}</h2>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                {{ $slot }}
            </div>
            @isset($footer)
                <div class="modal-footer">{{ $footer }}</div>
            @endisset
        </div>
    </div>
</div>
`,
  },
  {
    id: "page-header",
    name: "Page header",
    tag: "x-ui.page-header",
    desc: "The title row at the top of a page, with room for buttons on the right. Every page gets the same heading size and spacing.",
    props: [
      ["title", "required", "The page heading."],
      ["description", "none", "One line under the heading."],
      ["actions", "slot", "Buttons on the right, in <x-slot:actions>."],
    ],
    usage: `<x-ui.page-header title="Orders" description="All orders from the last 30 days.">
    <x-slot:actions>
        <x-ui.button href="{{ route('orders.create') }}">New order</x-ui.button>
    </x-slot>
</x-ui.page-header>`,
    html: () => `<div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
  <div>
    <h1 class="h3 mb-1">Orders</h1>
    <p class="text-body-secondary mb-0">All orders from the last 30 days.</p>
  </div>
  <div class="d-flex flex-wrap gap-2">
    <a href="#" class="btn btn-primary">New order</a>
  </div>
</div>`,
    live: () => `<x-ui.page-header title="Orders" description="All orders from the last 30 days.">
    <x-slot:actions>
        <x-ui.button href="#">New order</x-ui.button>
    </x-slot>
</x-ui.page-header>`,
    source: `{{-- Page header. See /styleguide for examples. --}}
@props(['title', 'description' => null])

<div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
    <div>
        <h1 class="h3 mb-1">{{ $title }}</h1>
        @if ($description)
            <p class="text-body-secondary mb-0">{{ $description }}</p>
        @endif
    </div>
    @isset($actions)
        <div class="d-flex flex-wrap gap-2">{{ $actions }}</div>
    @endisset
</div>
`,
  },
  {
    id: "layout",
    name: "Page layout",
    tag: "x-ui.layout",
    desc: "The outside of every page: loads your theme, adds the top bar, flash messages and a light/dark switch that remembers the choice. Wrap each page in it.",
    htmlDesc: "The top bar and main area to start each page from. Copy it into every new page.",
    props: [
      ["title", "app name", "Text in the browser tab."],
      ["nav", "slot", "Links in the top bar, in <x-slot:nav>."],
    ],
    usage: `<x-ui.layout title="Orders">
    <x-slot:nav>
        <a class="nav-link" href="{{ route('orders.index') }}">Orders</a>
        <a class="nav-link" href="{{ route('customers.index') }}">Customers</a>
    </x-slot>

    <x-ui.page-header title="Orders" />
    {{-- your page --}}
</x-ui.layout>`,
    html: () => `<nav class="navbar navbar-expand bg-body-tertiary border-bottom">
  <div class="container">
    <a class="navbar-brand fw-semibold" href="#">Acme Shop</a>
    <div class="navbar-nav me-auto">
      <a class="nav-link active" href="#">Orders</a>
      <a class="nav-link" href="#">Customers</a>
    </div>
    <button type="button" class="btn btn-sm btn-outline-secondary">Light / dark</button>
  </div>
</nav>
<main class="container py-4">
  <div class="alert alert-success mb-0" role="alert">Order #1042 was saved.</div>
</main>`,
    live: null,
    layoutOnly: true,
    source: "", // built per project by layoutBlade()
  },
];

export const BOOTSTRAP_CDN_CSS = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
export const BOOTSTRAP_CDN_JS = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js";

const THEME_TOGGLE = `    <script>
        function toggleTheme() {
            const next = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.dataset.bsTheme = next;
            localStorage.setItem('theme', next);
        }
    </script>`;

const EARLY_THEME = `    <script>
        // Use the saved light/dark choice before the page draws, so it doesn't flash.
        document.documentElement.dataset.bsTheme = localStorage.getItem('theme') || 'light';
    </script>`;

/** Head tags that load Bootstrap and the theme, for each kind of Laravel project. */
export function headAssets(kind: "vite" | "cdn" | "template", tplPath = "assets/css/styles.css") {
  if (kind === "vite") return "    @vite(['resources/sass/app.scss', 'resources/js/app.js'])";
  if (kind === "cdn")
    return `    <link rel="stylesheet" href="${BOOTSTRAP_CDN_CSS}">
    <link rel="stylesheet" href="{{ asset('css/purpletab-theme.css') }}">`;
  const dir = tplPath.includes("/") ? tplPath.slice(0, tplPath.lastIndexOf("/") + 1) : "";
  return `    <link rel="stylesheet" href="{{ asset('${tplPath}') }}">
    <link rel="stylesheet" href="{{ asset('${dir}purpletab-theme.css') }}">`;
}

const bodyScripts = (kind: "vite" | "cdn" | "template") => (kind === "vite" ? "" : `    <script src="${BOOTSTRAP_CDN_JS}"></script>\n`);

/** resources/views/components/ui/layout.blade.php */
export function layoutBlade(kind: "vite" | "cdn") {
  return `{{-- Page layout. Wrap every page in it. --}}
@props(['title' => config('app.name')])

<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $title }}</title>
${EARLY_THEME}
${headAssets(kind)}
</head>
<body>
    <nav class="navbar navbar-expand-md bg-body-tertiary border-bottom">
        <div class="container">
            <a class="navbar-brand fw-semibold" href="{{ url('/') }}">{{ config('app.name') }}</a>
            <div class="navbar-nav me-auto">{{ $nav ?? '' }}</div>
            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="toggleTheme()">Light / dark</button>
        </div>
    </nav>
    <main class="container py-4">
        <x-ui.alert type="success" />
        <x-ui.alert type="danger" />
        {{ $slot }}
    </main>
${bodyScripts(kind)}${THEME_TOGGLE}
</body>
</html>
`;
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Text for a Blade page: also stops Blade from reading @directives or {{ }} in it. */
const escapeBlade = (s: string) => escapeHtml(s).replace(/@/g, "&#64;").replace(/\{\{/g, "&#123;&#123;");

const STYLEGUIDE_CSS = `    <style>
        .pt-code { background: var(--bs-tertiary-bg); border: var(--bs-border-width) solid var(--bs-border-color); border-radius: var(--bs-border-radius); padding: 1rem; font-size: .8125rem; overflow-x: auto; margin: 0; }
        .pt-section { scroll-margin-top: 1rem; }
    </style>`;

export interface StyleguideInput {
  themeName: string;
  colors: string[];
  kind: "vite" | "cdn" | "template";
  tplPath?: string;
}

/** resources/views/purpletab/styleguide.blade.php: your own component library page at /styleguide. */
export function styleguideBlade(o: StyleguideInput) {
  const list = COMPONENTS.filter((c) => !(o.kind === "template" && c.layoutOnly));
  const sections = list
    .map(
      (c) => `        <section class="pt-section mb-5" id="${c.id}">
            <h2 class="h5 mb-1">${escapeBlade(c.name)} <code class="fs-6 fw-normal">&lt;${c.tag}&gt;</code></h2>
            <p class="text-body-secondary">${escapeBlade(c.desc)}</p>
${
  c.live
    ? `            <div class="card mb-3"><div class="card-body">
${c
  .live(o.colors)
  .split("\n")
  .map((l) => `                ${l}`)
  .join("\n")}
            </div></div>
`
    : ""
}            <pre class="pt-code"><code>@verbatim${escapeHtml(c.usage)}@endverbatim</code></pre>
        </section>`,
    )
    .join("\n\n");
  return `{{--
    Your component library: every component in your theme, with the code to copy.
    Open http://localhost:8000/styleguide while your app runs on your computer.
    Made by PurpleTab Theme Studio for the theme "${o.themeName.replace(/--|@|\{\{|\}\}/g, "")}".
--}}
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Styleguide · {{ config('app.name') }}</title>
${EARLY_THEME}
${headAssets(o.kind, o.tplPath)}
${STYLEGUIDE_CSS}
</head>
<body>
    <main class="container py-5" style="max-width: 960px">
        <x-ui.page-header title="Your components" description="Every component in your theme. Copy the code under each one into your pages.">
            <x-slot:actions>
                <x-ui.button variant="secondary" outline onclick="toggleTheme()">Light / dark</x-ui.button>
            </x-slot>
        </x-ui.page-header>

        <nav class="d-flex flex-wrap gap-2 mb-5">
${list.map((c) => `            <a class="btn btn-sm btn-outline-secondary" href="#${c.id}">${escapeBlade(c.name)}</a>`).join("\n")}
        </nav>

${sections}
    </main>
${bodyScripts(o.kind)}${THEME_TOGGLE}
</body>
</html>
`;
}

/** styleguide.html for plain HTML sites. */
export function styleguideHtml(themeName: string, colors: string[]) {
  const sections = COMPONENTS.filter((c) => !c.layoutOnly)
    .map(
      (c) => `    <section class="pt-section mb-5" id="${c.id}">
      <h2 class="h5 mb-1">${escapeHtml(c.name)} <code class="fs-6 fw-normal">snippets/${c.id}.html</code></h2>
      <p class="text-body-secondary">${escapeHtml(c.htmlDesc ?? c.desc)}</p>
      <div class="card mb-3"><div class="card-body">
${c
  .html(colors)
  .split("\n")
  .map((l) => `        ${l}`)
  .join("\n")}
      </div></div>
      <pre class="pt-code"><code>${escapeHtml(c.html(colors))}</code></pre>
    </section>`,
    )
    .join("\n\n");
  return `<!doctype html>
<!-- Your component library for the theme "${themeName.replace(/--/g, "-")}". Made by PurpleTab Theme Studio. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Styleguide · ${escapeHtml(themeName)}</title>
  <script>document.documentElement.dataset.bsTheme = localStorage.getItem('theme') || 'light';</script>
  <link rel="stylesheet" href="${BOOTSTRAP_CDN_CSS}">
  <link rel="stylesheet" href="css/purpletab-theme.css">
${STYLEGUIDE_CSS.replace(/^ {4}/gm, "  ")}
</head>
<body>
  <main class="container py-5" style="max-width: 960px">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="h3 mb-1">Your components</h1>
        <p class="text-body-secondary mb-0">Every component in your theme. Copy the HTML under each one into your pages.</p>
      </div>
      <button type="button" class="btn btn-outline-secondary" onclick="toggleTheme()">Light / dark</button>
    </div>

${sections}
  </main>
  <script src="${BOOTSTRAP_CDN_JS}"></script>
  <script>
    function toggleTheme() {
      const next = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.bsTheme = next;
      localStorage.setItem('theme', next);
    }
  </script>
</body>
</html>
`;
}

export const ROUTE_FILE = `<?php

// Adds the /styleguide page that shows every component in your theme.
// It only opens on your own computer (APP_ENV=local), never on the live site.

use Illuminate\\Support\\Facades\\Route;

if (app()->isLocal()) {
    Route::middleware('web')->group(function () {
        Route::view('/styleguide', 'purpletab.styleguide');
    });
}
`;
