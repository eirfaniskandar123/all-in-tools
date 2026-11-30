import { cap, type KitComponent } from "./types";

/** The components from the first kit: buttons, pop-ups, cards, badges, tables, page header and layout. */
export const CORE: KitComponent[] = [
  {
    id: "button",
    name: "Button",
    tag: "x-ui.button",
    category: "actions",
    desc: "Buttons and links that look like buttons. The colour, corners and padding come from your theme.",
    props: [
      ["variant", "primary", "Any colour in your theme: primary, secondary, success, warning, danger, info, or one you added."],
      ["outline", "false", "Add outline for an outlined button."],
      ["size", "none", "sm for small, lg for large."],
      ["href", "none", "Give it a link and it becomes an <a> that looks like a button."],
      ["type", "button", 'Use type="submit" for the button that sends a form.'],
      ["loading", "false", "Shows a spinner and stops more clicks, for example while a form sends."],
      ["block", "false", "Makes the button as wide as its box."],
    ],
    examples: (colors) => [
      {
        title: "Colours",
        note: "One for every colour in your theme.",
        blade: colors.map((c) => `<x-ui.button variant="${c}">${cap(c)}</x-ui.button>`).join("\n"),
        html: `<div class="d-flex flex-wrap gap-2">\n${colors.map((c) => `  <button type="button" class="btn btn-${c}">${cap(c)}</button>`).join("\n")}\n</div>`,
      },
      {
        title: "Outline",
        blade: colors
          .slice(0, 4)
          .map((c) => `<x-ui.button variant="${c}" outline>${cap(c)}</x-ui.button>`)
          .join("\n"),
        html: `<div class="d-flex flex-wrap gap-2">\n${colors
          .slice(0, 4)
          .map((c) => `  <button type="button" class="btn btn-outline-${c}">${cap(c)}</button>`)
          .join("\n")}\n</div>`,
      },
      {
        title: "Sizes",
        blade: `<x-ui.button size="sm">Small</x-ui.button>\n<x-ui.button>Normal</x-ui.button>\n<x-ui.button size="lg">Large</x-ui.button>`,
        html: `<div class="d-flex flex-wrap align-items-center gap-2">\n  <button type="button" class="btn btn-primary btn-sm">Small</button>\n  <button type="button" class="btn btn-primary">Normal</button>\n  <button type="button" class="btn btn-primary btn-lg">Large</button>\n</div>`,
      },
      {
        title: "Link and submit",
        note: "With href it becomes a link. In a form, use type=\"submit\".",
        blade: `<x-ui.button href="#" variant="secondary" outline>Cancel</x-ui.button>\n<x-ui.button type="submit">Save order</x-ui.button>\n<x-ui.button disabled>Disabled</x-ui.button>`,
        html: `<div class="d-flex flex-wrap gap-2">\n  <a href="#" class="btn btn-outline-secondary">Cancel</a>\n  <button type="submit" class="btn btn-primary">Save order</button>\n  <button type="button" class="btn btn-primary" disabled>Disabled</button>\n</div>`,
      },
      {
        title: "Loading and full width",
        blade: `<x-ui.button loading>Saving…</x-ui.button>\n<x-ui.button variant="success" block>Pay now</x-ui.button>`,
        html: `<button type="button" class="btn btn-primary" disabled aria-busy="true">\n  <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span> Saving…\n</button>\n<button type="button" class="btn btn-success w-100 mt-2">Pay now</button>`,
      },
    ],
    usage: `<x-ui.button href="{{ route('orders.create') }}">New order</x-ui.button>

<x-ui.button variant="danger" size="sm">Delete</x-ui.button>`,
    source: `{{-- Button. See /styleguide for examples. --}}
@props([
    'variant' => 'primary',
    'outline' => false,
    'size' => null,
    'href' => null,
    'type' => 'button',
    'loading' => false,
    'block' => false,
])

@php
    $classes = 'btn btn-' . ($outline ? 'outline-' : '') . $variant . ($size ? ' btn-' . $size : '') . ($block ? ' w-100' : '');
@endphp

@if ($href)
    <a href="{{ $href }}" {{ $attributes->merge(['class' => $classes]) }}>{{ $slot }}</a>
@else
    <button type="{{ $type }}" @if ($loading) disabled aria-busy="true" @endif {{ $attributes->merge(['class' => $classes]) }}>
        @if ($loading)
            <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
        @endif
        {{ $slot }}
    </button>
@endif
`,
  },
  {
    id: "modal",
    name: "Pop-up (modal)",
    tag: "x-ui.modal",
    category: "actions",
    desc: "A pop-up window, for example to confirm a delete. Open it from any button with data-bs-toggle and data-bs-target.",
    props: [
      ["id", "required", 'A unique name. The button that opens it uses the same name: data-bs-target="#delete-order".'],
      ["title", "required", "Heading of the pop-up."],
      ["footer", "slot", "Buttons at the bottom, in <x-slot:footer>."],
    ],
    examples: () => [
      {
        title: "Confirm before deleting",
        note: "The button opens the pop-up with the same id.",
        blade: `<x-ui.button variant="danger" data-bs-toggle="modal" data-bs-target="#delete-order">
    Delete order
</x-ui.button>

<x-ui.modal id="delete-order" title="Delete order #1039?">
    The customer was already refunded. This can't be undone.

    <x-slot:footer>
        <x-ui.button variant="secondary" outline data-bs-dismiss="modal">Keep it</x-ui.button>
        <x-ui.button variant="danger" data-bs-dismiss="modal">Delete</x-ui.button>
    </x-slot>
</x-ui.modal>`,
        html: `<div class="modal position-static d-block" tabindex="-1">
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
      },
    ],
    usage: `<x-ui.modal id="delete-order" title="Delete order #{{ $order->id }}?">
    This can't be undone.

    <x-slot:footer>
        <x-ui.button variant="secondary" outline data-bs-dismiss="modal">Keep it</x-ui.button>
        <form method="POST" action="{{ route('orders.destroy', $order) }}">
            @csrf
            @method('DELETE')
            <x-ui.button variant="danger" type="submit">Delete</x-ui.button>
        </form>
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
    id: "card",
    name: "Card",
    tag: "x-ui.card",
    category: "display",
    desc: "A box for a group of content, with an optional title and footer. Corners, outline, shadow and padding come from your theme.",
    props: [
      ["title", "none", "Heading at the top of the card."],
      ["href", "none", "Makes the whole card a link. With motion on, it lifts when you point at it."],
      ["footer", "slot", "Put buttons in <x-slot:footer> to show them at the bottom."],
    ],
    examples: () => [
      {
        title: "With a title and footer",
        blade: `<x-ui.card title="Customer">
    <p class="mb-1">Aisyah Rahman</p>
    <p class="text-body-secondary mb-0">aisyah@example.com</p>

    <x-slot:footer>
        <x-ui.button size="sm">Edit customer</x-ui.button>
    </x-slot>
</x-ui.card>`,
        html: `<div class="card">
  <div class="card-header">Customer</div>
  <div class="card-body">
    <p class="mb-1">Aisyah Rahman</p>
    <p class="text-body-secondary mb-0">aisyah@example.com</p>
  </div>
  <div class="card-footer">
    <button type="button" class="btn btn-primary btn-sm">Edit customer</button>
  </div>
</div>`,
      },
      {
        title: "Plain",
        blade: `<x-ui.card>
    Your order is on its way.
</x-ui.card>`,
        html: `<div class="card">\n  <div class="card-body">Your order is on its way.</div>\n</div>`,
      },
      {
        title: "Clickable",
        note: "The whole card is a link. Point at it: with motion on, it lifts.",
        blade: `<x-ui.card href="#" title="Order #1042">
    Aisyah Rahman · RM 128.00
</x-ui.card>`,
        html: `<a href="#" class="card pt-card-link text-reset text-decoration-none">
  <div class="card-header">Order #1042</div>
  <div class="card-body">Aisyah Rahman · RM 128.00</div>
</a>`,
      },
    ],
    source: `{{-- Card. See /styleguide for examples. --}}
@props(['title' => null, 'href' => null])

@php
    // With href the whole card is a link (pt-card-link lifts it on hover when motion is on).
    $tag = $href ? 'a' : 'div';
@endphp

<{{ $tag }} @if ($href) href="{{ $href }}" @endif
    {{ $attributes->class(['card', 'pt-card-link text-reset text-decoration-none' => $href]) }}>
    @if ($title)
        <div class="card-header">{{ $title }}</div>
    @endif
    <div class="card-body">
        {{ $slot }}
    </div>
    @isset($footer)
        <div class="card-footer">{{ $footer }}</div>
    @endisset
</{{ $tag }}>
`,
  },
  {
    id: "badge",
    name: "Badge",
    tag: "x-ui.badge",
    category: "display",
    desc: "A small label for a status or a count. The text colour is picked for you so it stays readable.",
    props: [
      ["color", "primary", "Any colour in your theme."],
      ["pill", "false", "Force fully round ends, whatever the theme says."],
    ],
    examples: (colors) => [
      {
        title: "Colours",
        blade: colors.map((c) => `<x-ui.badge color="${c}">${cap(c)}</x-ui.badge>`).join("\n"),
        html: `<div class="d-flex flex-wrap gap-2">\n${colors.map((c) => `  <span class="badge text-bg-${c}">${cap(c)}</span>`).join("\n")}\n</div>`,
      },
      {
        title: "Status from your data",
        note: "Pick the colour from the record.",
        blade: `<x-ui.badge :color="$order->is_paid ? 'success' : 'warning'">Paid</x-ui.badge>\n<x-ui.badge color="warning" pill>3 new</x-ui.badge>`,
        live: `<x-ui.badge color="success">Paid</x-ui.badge>\n<x-ui.badge color="warning" pill>3 new</x-ui.badge>`,
        html: `<div class="d-flex flex-wrap gap-2">\n  <span class="badge text-bg-success">Paid</span>\n  <span class="badge text-bg-warning rounded-pill">3 new</span>\n</div>`,
      },
    ],
    usage: `<x-ui.badge :color="$order->is_paid ? 'success' : 'warning'">
    {{ $order->status }}
</x-ui.badge>`,
    source: `{{-- Badge. See /styleguide for examples. --}}
@props(['color' => 'primary', 'pill' => false])

<span {{ $attributes->class(['badge', 'text-bg-' . $color, 'rounded-pill' => $pill]) }}>{{ $slot }}</span>
`,
  },
  {
    id: "table",
    name: "Table",
    tag: "x-ui.table",
    category: "display",
    desc: "A table that scrolls sideways on phones instead of breaking the page. Give it the column names, then loop over your rows. Columns with a key become sort links, and an empty table can show a message.",
    props: [
      ["headers", "[]", "Column names. Give a column a key to make it sortable: ['Order', 'total' => 'Total'] adds ?sort=total&direction=asc."],
      ["empty", "none", "Message shown when there are no rows."],
      ["striped", "false", "Shades every other row."],
      ["hover", "false", "Highlights the row under the pointer."],
    ],
    examples: () => [
      {
        title: "Sortable columns and row actions",
        note: "Click Customer or Total: the address gets ?sort=…&direction=…, which your controller reads.",
        blade: `<x-ui.card>
    <x-ui.table hover :headers="['Order', 'customer' => 'Customer', 'total' => 'Total', '']">
        <tr>
            <td>#1041</td><td>Aisyah Rahman</td><td>128.00</td>
            <td class="text-end"><x-ui.button size="sm" variant="secondary" outline href="#">View</x-ui.button></td>
        </tr>
        <tr>
            <td>#1040</td><td>Daniel Lim</td><td>64.50</td>
            <td class="text-end"><x-ui.button size="sm" variant="secondary" outline href="#">View</x-ui.button></td>
        </tr>
    </x-ui.table>
</x-ui.card>`,
        html: `<div class="card">
  <div class="card-body">
    <div class="table-responsive">
      <table class="table align-middle mb-0 table-hover">
        <thead><tr>
          <th scope="col">Order</th>
          <th scope="col" aria-sort="ascending"><a href="?sort=customer&amp;direction=desc" class="link-body-emphasis text-decoration-none">Customer <span aria-hidden="true">↑</span></a></th>
          <th scope="col"><a href="?sort=total&amp;direction=asc" class="link-body-emphasis text-decoration-none">Total <span aria-hidden="true" class="text-body-tertiary">↕</span></a></th>
          <th scope="col"></th>
        </tr></thead>
        <tbody>
          <tr><td>#1041</td><td>Aisyah Rahman</td><td>128.00</td><td class="text-end"><a href="#" class="btn btn-outline-secondary btn-sm">View</a></td></tr>
          <tr><td>#1040</td><td>Daniel Lim</td><td>64.50</td><td class="text-end"><a href="#" class="btn btn-outline-secondary btn-sm">View</a></td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>`,
      },
      {
        title: "No rows yet",
        blade: `<x-ui.table :headers="['Order', 'Total']" empty="No orders yet." striped>
    {{-- @foreach over an empty list prints nothing, so the message shows --}}
</x-ui.table>`,
        live: `<x-ui.table :headers="['Order', 'Total']" empty="No orders yet." striped></x-ui.table>`,
        html: `<div class="table-responsive">
  <table class="table align-middle mb-0 table-striped">
    <thead><tr><th scope="col">Order</th><th scope="col">Total</th></tr></thead>
    <tbody>
      <tr><td colspan="2" class="text-center text-body-secondary py-4">No orders yet.</td></tr>
    </tbody>
  </table>
</div>`,
      },
      {
        title: "In a card",
        blade: `<x-ui.card>
    <x-ui.table :headers="['Order', 'Customer', 'Status', 'Total']">
        <tr><td>#1041</td><td>Aisyah Rahman</td><td><x-ui.badge color="success">Paid</x-ui.badge></td><td>128.00</td></tr>
        <tr><td>#1040</td><td>Daniel Lim</td><td><x-ui.badge color="warning">Pending</x-ui.badge></td><td>64.50</td></tr>
    </x-ui.table>
</x-ui.card>`,
        html: `<div class="card">
  <div class="card-body">
    <div class="table-responsive">
      <table class="table align-middle mb-0">
        <thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col">Total</th></tr></thead>
        <tbody>
          <tr><td>#1041</td><td>Aisyah Rahman</td><td><span class="badge text-bg-success">Paid</span></td><td>128.00</td></tr>
          <tr><td>#1040</td><td>Daniel Lim</td><td><span class="badge text-bg-warning">Pending</span></td><td>64.50</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>`,
      },
    ],
    usage: `{{-- Controller: sort by the column in the address, only the ones you allow --}}
$sort = in_array($request->sort, ['customer_name', 'total']) ? $request->sort : 'created_at';
$orders = Order::orderBy($sort, $request->direction === 'asc' ? 'asc' : 'desc')->paginate(20);

{{-- Page --}}
<x-ui.card title="Recent orders">
    <x-ui.table :headers="['Order', 'customer_name' => 'Customer', 'Status', 'total' => 'Total']" empty="No orders yet.">
        @foreach ($orders as $order)
            <tr>
                <td>#{{ $order->id }}</td>
                <td>{{ $order->customer_name }}</td>
                <td><x-ui.badge color="success">{{ $order->status }}</x-ui.badge></td>
                <td>{{ number_format($order->total, 2) }}</td>
            </tr>
        @endforeach
    </x-ui.table>
</x-ui.card>
<x-ui.pagination :paginator="$orders" />`,
    source: `{{-- Table. Columns with a key are sort links. See /styleguide for examples. --}}
@props(['headers' => [], 'empty' => null, 'striped' => false, 'hover' => false])

<div class="table-responsive">
    <table {{ $attributes->class(['table align-middle mb-0', 'table-striped' => $striped, 'table-hover' => $hover]) }}>
        @if ($headers)
            <thead>
                <tr>
                    @foreach ($headers as $key => $header)
                        @if (is_string($key))
                            @php
                                $sorted = request('sort') === $key;
                                $asc = request('direction') === 'asc';
                                $next = $sorted && $asc ? 'desc' : 'asc';
                            @endphp
                            <th scope="col" @if ($sorted) aria-sort="{{ $asc ? 'ascending' : 'descending' }}" @endif>
                                <a href="{{ request()->fullUrlWithQuery(['sort' => $key, 'direction' => $next, 'page' => null]) }}"
                                    class="link-body-emphasis text-decoration-none">
                                    {{ $header }}
                                    @if ($sorted)
                                        <span aria-hidden="true">{{ $asc ? '↑' : '↓' }}</span>
                                    @else
                                        <span aria-hidden="true" class="text-body-tertiary">↕</span>
                                    @endif
                                </a>
                            </th>
                        @else
                            <th scope="col">{{ $header }}</th>
                        @endif
                    @endforeach
                </tr>
            </thead>
        @endif
        <tbody>
            @if (trim($slot) === '' && $empty)
                <tr><td colspan="{{ max(1, count($headers)) }}" class="text-center text-body-secondary py-4">{{ $empty }}</td></tr>
            @else
                {{ $slot }}
            @endif
        </tbody>
    </table>
</div>
`,
  },
  {
    id: "page-header",
    name: "Page header",
    tag: "x-ui.page-header",
    category: "layout",
    desc: "The title row at the top of a page, with room for buttons on the right. Every page gets the same heading size and spacing.",
    props: [
      ["title", "required", "The page heading."],
      ["description", "none", "One line under the heading."],
      ["actions", "slot", "Buttons on the right, in <x-slot:actions>."],
    ],
    examples: () => [
      {
        title: "With a button",
        blade: `<x-ui.page-header title="Orders" description="All orders from the last 30 days.">
    <x-slot:actions>
        <x-ui.button href="#">New order</x-ui.button>
    </x-slot>
</x-ui.page-header>`,
        html: `<div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
  <div>
    <h1 class="h3 mb-1">Orders</h1>
    <p class="text-body-secondary mb-0">All orders from the last 30 days.</p>
  </div>
  <div class="d-flex flex-wrap gap-2">
    <a href="#" class="btn btn-primary">New order</a>
  </div>
</div>`,
      },
    ],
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
    category: "layout",
    desc: "The outside of every page: loads your theme, adds the top bar, flash messages and a light/dark switch that remembers the choice. Wrap each page in it.",
    htmlDesc: "The top bar and main area to start each page from. Copy it into every new page.",
    props: [
      ["title", "app name", "Text in the browser tab."],
      ["nav", "slot", "Links in the top bar, in <x-slot:nav>. Use x-ui.nav-link for each."],
    ],
    examples: () => [
      {
        title: "A page",
        note: "Shown here without the outer page, since this page has its own.",
        blade: `<x-ui.layout title="Orders">
    <x-slot:nav>
        <x-ui.nav-link href="#" active>Orders</x-ui.nav-link>
        <x-ui.nav-link href="#">Customers</x-ui.nav-link>
    </x-slot>

    <x-ui.page-header title="Orders" />
    {{-- your page --}}
</x-ui.layout>`,
        live: `<x-ui.navbar brand="Acme Shop" id="sg-layout-nav">
    <x-ui.nav-link href="#" active>Orders</x-ui.nav-link>
    <x-ui.nav-link href="#">Customers</x-ui.nav-link>
</x-ui.navbar>`,
        html: `<nav class="navbar navbar-expand-md bg-body-tertiary border-bottom">
  <div class="container">
    <a class="navbar-brand fw-semibold" href="#">Acme Shop</a>
    <div class="navbar-nav me-auto">
      <a class="nav-link active" aria-current="page" href="#">Orders</a>
      <a class="nav-link" href="#">Customers</a>
    </div>
    <button type="button" class="btn btn-sm btn-outline-secondary">Light / dark</button>
  </div>
</nav>
<main class="container py-4">
  <div class="alert alert-success mb-0" role="alert">Order #1042 was saved.</div>
</main>`,
      },
    ],
    layoutOnly: true,
    source: "", // built per project by layoutBlade()
  },
];
