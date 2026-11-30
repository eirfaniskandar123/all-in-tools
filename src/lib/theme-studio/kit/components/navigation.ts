import type { KitComponent } from "./types";

export const NAVIGATION: KitComponent[] = [
  {
    id: "navbar",
    name: "Top bar",
    tag: "x-ui.navbar",
    category: "navigation",
    desc: "The bar at the top of the page with your app name and links. On phones the links fold into a menu button.",
    htmlDesc: "The bar at the top of the page. On phones the links fold into a menu button (needs Bootstrap's JavaScript).",
    props: [
      ["brand", "app name", "The name on the left."],
      ["href", "home page", "Where the name links to."],
      ["expand", "md", "From which screen size the links show in a row: sm, md, lg or xl."],
      ["actions", "slot", "Buttons on the right, in <x-slot:actions>."],
    ],
    examples: () => [
      {
        title: "With links and a button",
        blade: `<x-ui.navbar brand="Acme Shop">
    <x-ui.nav-link href="#" active>Orders</x-ui.nav-link>
    <x-ui.nav-link href="#">Customers</x-ui.nav-link>
    <x-ui.nav-link href="#">Reports</x-ui.nav-link>

    <x-slot:actions>
        <x-ui.button size="sm" variant="secondary" outline>Log out</x-ui.button>
    </x-slot>
</x-ui.navbar>`,
        live: `<x-ui.navbar brand="Acme Shop" id="sg-navbar">
    <x-ui.nav-link href="#" active>Orders</x-ui.nav-link>
    <x-ui.nav-link href="#">Customers</x-ui.nav-link>
    <x-ui.nav-link href="#">Reports</x-ui.nav-link>
    <x-slot:actions>
        <x-ui.button size="sm" variant="secondary" outline>Log out</x-ui.button>
    </x-slot>
</x-ui.navbar>`,
        html: `<nav class="navbar navbar-expand-md bg-body-tertiary border-bottom">
  <div class="container">
    <a class="navbar-brand fw-semibold" href="#">Acme Shop</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#main-nav" aria-controls="main-nav" aria-expanded="false" aria-label="Open the menu">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="main-nav">
      <div class="navbar-nav me-auto">
        <a class="nav-link active" aria-current="page" href="#">Orders</a>
        <a class="nav-link" href="#">Customers</a>
        <a class="nav-link" href="#">Reports</a>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn btn-outline-secondary btn-sm">Log out</button>
      </div>
    </div>
  </div>
</nav>`,
      },
    ],
    usage: `<x-ui.navbar>
    <x-ui.nav-link :href="route('orders.index')">Orders</x-ui.nav-link>
    <x-ui.nav-link :href="route('customers.index')">Customers</x-ui.nav-link>

    <x-slot:actions>
        <form method="POST" action="{{ route('logout') }}">
            @csrf
            <x-ui.button type="submit" size="sm" variant="secondary" outline>Log out</x-ui.button>
        </form>
    </x-slot>
</x-ui.navbar>`,
    source: `{{-- Top bar with links that fold into a menu on phones. See /styleguide for examples. --}}
@props(['brand' => config('app.name'), 'href' => url('/'), 'expand' => 'md'])

@php
    $id = $attributes->get('id', 'main-nav');
@endphp

<nav {{ $attributes->except('id')->merge(['class' => 'navbar navbar-expand-' . $expand . ' bg-body-tertiary border-bottom']) }}>
    <div class="container">
        <a class="navbar-brand fw-semibold" href="{{ $href }}">{{ $brand }}</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#{{ $id }}"
            aria-controls="{{ $id }}" aria-expanded="false" aria-label="Open the menu">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="{{ $id }}">
            <div class="navbar-nav me-auto">{{ $slot }}</div>
            @isset($actions)
                <div class="d-flex align-items-center gap-2">{{ $actions }}</div>
            @endisset
        </div>
    </div>
</nav>
`,
  },
  {
    id: "nav-link",
    name: "Nav link",
    tag: "x-ui.nav-link",
    category: "navigation",
    desc: "A link for the top bar or the sidebar. It marks itself as the current page by itself when its address matches.",
    htmlDesc: "A link for the top bar or the sidebar. Add active to the current page's link.",
    props: [
      ["href", "required", "Where it goes."],
      ["active", "auto", "Force it on or off. By default it is on when the address matches the current page."],
    ],
    examples: () => [
      {
        title: "As pills",
        note: "Put them in any nav: the top bar, the sidebar, or a row like this.",
        blade: `<nav class="nav nav-pills">
    <x-ui.nav-link href="#" active>Overview</x-ui.nav-link>
    <x-ui.nav-link href="#">Orders</x-ui.nav-link>
    <x-ui.nav-link href="#">Settings</x-ui.nav-link>
</nav>`,
        html: `<nav class="nav nav-pills">
  <a class="nav-link active" aria-current="page" href="#">Overview</a>
  <a class="nav-link" href="#">Orders</a>
  <a class="nav-link" href="#">Settings</a>
</nav>`,
      },
    ],
    usage: `<x-ui.nav-link :href="route('orders.index')">Orders</x-ui.nav-link>

{{-- Also on for /orders/1042 and /orders/create --}}
<x-ui.nav-link :href="route('orders.index')" :active="request()->routeIs('orders.*')">Orders</x-ui.nav-link>`,
    source: `{{-- Nav link that marks the current page. See /styleguide for examples. --}}
@props(['href', 'active' => null])

@php
    $isActive = $active ?? url()->current() === url($href);
@endphp

<a href="{{ $href }}" @if ($isActive) aria-current="page" @endif
    {{ $attributes->class(['nav-link', 'active' => $isActive]) }}>{{ $slot }}</a>
`,
  },
  {
    id: "sidebar",
    name: "Sidebar",
    tag: "x-ui.sidebar",
    category: "navigation",
    desc: "A side menu for admin pages. Put it in the first column of a row and fill it with nav links.",
    htmlDesc: "A side menu for admin pages.",
    props: [
      ["title", "none", "A small heading above the links."],
      ["label", "Sidebar", "Name for screen readers."],
    ],
    examples: () => [
      {
        title: "Next to the page",
        blade: `<div class="row g-4">
    <div class="col-md-4 col-lg-3">
        <x-ui.sidebar title="Shop">
            <x-ui.nav-link href="#" active>Dashboard</x-ui.nav-link>
            <x-ui.nav-link href="#">Orders</x-ui.nav-link>
            <x-ui.nav-link href="#">Products</x-ui.nav-link>
            <x-ui.nav-link href="#">Customers</x-ui.nav-link>
        </x-ui.sidebar>
    </div>
    <div class="col-md-8 col-lg-9">
        <x-ui.page-header title="Dashboard" />
    </div>
</div>`,
        html: `<div class="row g-4">
  <div class="col-md-4 col-lg-3">
    <nav class="d-flex flex-column gap-1 p-3 bg-body-tertiary border rounded-3" aria-label="Sidebar">
      <div class="small fw-semibold text-body-secondary text-uppercase px-3 mb-1">Shop</div>
      <div class="nav nav-pills flex-column gap-1">
        <a class="nav-link active" aria-current="page" href="#">Dashboard</a>
        <a class="nav-link" href="#">Orders</a>
        <a class="nav-link" href="#">Products</a>
        <a class="nav-link" href="#">Customers</a>
      </div>
    </nav>
  </div>
  <div class="col-md-8 col-lg-9">
    <h1 class="h3 mb-1">Dashboard</h1>
  </div>
</div>`,
      },
    ],
    source: `{{-- Side menu. Fill it with x-ui.nav-link. See /styleguide for examples. --}}
@props(['title' => null, 'label' => 'Sidebar'])

<nav aria-label="{{ $label }}" {{ $attributes->merge(['class' => 'd-flex flex-column gap-1 p-3 bg-body-tertiary border rounded-3']) }}>
    @if ($title)
        <div class="small fw-semibold text-body-secondary text-uppercase px-3 mb-1">{{ $title }}</div>
    @endif
    <div class="nav nav-pills flex-column gap-1">
        {{ $slot }}
    </div>
</nav>
`,
  },
  {
    id: "breadcrumb",
    name: "Breadcrumb",
    tag: "x-ui.breadcrumb",
    category: "navigation",
    desc: "Shows where the page is, like Orders › #1042 › Edit. The last item is the current page.",
    htmlDesc: "Shows where the page is. The last item is the current page.",
    props: [["items", "[]", "Text => link, in order. The last one doesn't need a link."]],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.breadcrumb :items="['Orders' => '#', '#1042' => '#', 'Edit' => null]" />`,
        html: `<nav aria-label="breadcrumb">
  <ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="#">Orders</a></li>
    <li class="breadcrumb-item"><a href="#">#1042</a></li>
    <li class="breadcrumb-item active" aria-current="page">Edit</li>
  </ol>
</nav>`,
      },
    ],
    usage: `<x-ui.breadcrumb :items="[
    'Orders' => route('orders.index'),
    '#' . $order->id => route('orders.show', $order),
    'Edit' => null,
]" />`,
    source: `{{-- Breadcrumb. See /styleguide for examples. --}}
@props(['items' => []])

<nav aria-label="breadcrumb" {{ $attributes }}>
    <ol class="breadcrumb">
        @foreach ($items as $text => $url)
            @if ($loop->last || ! $url)
                <li class="breadcrumb-item active" @if ($loop->last) aria-current="page" @endif>{{ $text }}</li>
            @else
                <li class="breadcrumb-item"><a href="{{ $url }}">{{ $text }}</a></li>
            @endif
        @endforeach
    </ol>
</nav>
`,
  },
  {
    id: "tabs",
    name: "Tabs",
    tag: "x-ui.tabs",
    category: "navigation",
    desc: "Links that look like tabs, for pages with several parts, like Details, Items and History. Each tab is its own page, so it works without JavaScript and the back button works.",
    htmlDesc: "Links that look like tabs, for pages with several parts.",
    props: [
      ["items", "[]", "Text => link."],
      ["active", "auto", "The text of the current tab. By default it matches the current address."],
      ["variant", "tabs", "tabs, pills or underline."],
    ],
    examples: () => [
      {
        title: "Tabs, pills and underline",
        blade: `<x-ui.tabs :items="['Details' => '#', 'Items' => '#', 'History' => '#']" active="Details" />
<x-ui.tabs variant="pills" :items="['Details' => '#', 'Items' => '#', 'History' => '#']" active="Items" />
<x-ui.tabs variant="underline" :items="['Details' => '#', 'Items' => '#', 'History' => '#']" active="History" />`,
        html: ["tabs", "pills", "underline"]
          .map(
            (v, n) => `<ul class="nav nav-${v} mb-3">
${["Details", "Items", "History"].map((t, i) => (i === n ? `  <li class="nav-item"><a class="nav-link active" aria-current="page" href="#">${t}</a></li>` : `  <li class="nav-item"><a class="nav-link" href="#">${t}</a></li>`)).join("\n")}
</ul>`,
          )
          .join("\n"),
      },
    ],
    usage: `<x-ui.tabs :items="[
    'Details' => route('orders.show', $order),
    'Items' => route('orders.items', $order),
    'History' => route('orders.history', $order),
]" />`,
    source: `{{-- Tabs made of links. See /styleguide for examples. --}}
@props(['items' => [], 'active' => null, 'variant' => 'tabs'])

<ul {{ $attributes->merge(['class' => 'nav nav-' . $variant . ' mb-3']) }}>
    @foreach ($items as $text => $url)
        @php
            $on = $active !== null ? $active === $text : url()->current() === url($url);
        @endphp
        <li class="nav-item">
            <a href="{{ $url }}" @class(['nav-link', 'active' => $on]) @if ($on) aria-current="page" @endif>{{ $text }}</a>
        </li>
    @endforeach
</ul>
`,
  },
  {
    id: "pagination",
    name: "Pagination",
    tag: "x-ui.pagination",
    category: "navigation",
    desc: "Page numbers under a list, for results from ->paginate(). It uses Laravel's own Bootstrap 5 page links, so you don't change any settings.",
    htmlDesc: "Page numbers under a list.",
    props: [["paginator", "required", "What ->paginate() or ->simplePaginate() returned."]],
    examples: () => [
      {
        title: "Under a list",
        note: "On phones it shows only Previous and Next.",
        blade: `<x-ui.pagination :paginator="$orders" />`,
        live: `<x-ui.pagination :paginator="new \\Illuminate\\Pagination\\LengthAwarePaginator(range(1, 20), 120, 20, 2, ['path' => url()->current()])" />`,
        html: `<nav class="d-flex justify-items-center justify-content-between">
  <div class="d-flex justify-content-between flex-fill d-sm-none">
    <ul class="pagination">
      <li class="page-item"><a class="page-link" href="#">&laquo; Previous</a></li>
      <li class="page-item"><a class="page-link" href="#">Next &raquo;</a></li>
    </ul>
  </div>
  <div class="d-none flex-sm-fill d-sm-flex align-items-sm-center justify-content-sm-between">
    <div>
      <p class="small text-muted">Showing <span class="fw-semibold">21</span> to <span class="fw-semibold">40</span> of <span class="fw-semibold">120</span> results</p>
    </div>
    <div>
      <ul class="pagination">
        <li class="page-item"><a class="page-link" href="#" aria-label="&laquo; Previous">&lsaquo;</a></li>
        <li class="page-item"><a class="page-link" href="#">1</a></li>
        <li class="page-item active" aria-current="page"><span class="page-link">2</span></li>
        <li class="page-item"><a class="page-link" href="#">3</a></li>
        <li class="page-item disabled" aria-disabled="true"><span class="page-link">...</span></li>
        <li class="page-item"><a class="page-link" href="#">6</a></li>
        <li class="page-item"><a class="page-link" href="#" aria-label="Next &raquo;">&rsaquo;</a></li>
      </ul>
    </div>
  </div>
</nav>`,
      },
    ],
    usage: `{{-- Controller --}}
$orders = Order::latest()->paginate(20);

{{-- Page --}}
<x-ui.card>
    <x-ui.table :headers="['Order', 'Total']">
        @foreach ($orders as $order) ... @endforeach
    </x-ui.table>
</x-ui.card>
<x-ui.pagination :paginator="$orders" />`,
    source: `{{-- Page numbers for ->paginate() results, with Laravel's Bootstrap 5 links. See /styleguide for examples. --}}
@props(['paginator'])

@if ($paginator->hasPages())
    <div {{ $attributes->merge(['class' => 'mt-3']) }}>
        {{ $paginator->onEachSide(1)->links($paginator instanceof \\Illuminate\\Contracts\\Pagination\\LengthAwarePaginator ? 'pagination::bootstrap-5' : 'pagination::simple-bootstrap-5') }}
    </div>
@endif
`,
  },
  {
    id: "steps",
    name: "Steps",
    tag: "x-ui.steps",
    category: "navigation",
    desc: "Shows progress through a form in several steps, like Customer › Items › Payment.",
    htmlDesc: "Shows progress through a form in several steps.",
    props: [
      ["steps", "[]", "The step names, in order."],
      ["current", "1", "The step the user is on, counting from 1."],
    ],
    examples: () => [
      {
        title: "On step 2 of 3",
        blade: `<x-ui.steps :steps="['Customer', 'Items', 'Payment']" current="2" />`,
        html: `<ol class="d-flex flex-wrap align-items-center gap-2 list-unstyled mb-4">
  <li class="d-flex align-items-center gap-2">
    <span class="badge rounded-pill text-bg-primary">✓</span>
    <span>Customer</span>
  </li>
  <li class="flex-grow-1 border-top" role="presentation"></li>
  <li class="d-flex align-items-center gap-2" aria-current="step">
    <span class="badge rounded-pill text-bg-primary">2</span>
    <span class="fw-semibold">Items</span>
  </li>
  <li class="flex-grow-1 border-top" role="presentation"></li>
  <li class="d-flex align-items-center gap-2">
    <span class="badge rounded-pill bg-body-secondary text-body-secondary border">3</span>
    <span class="text-body-secondary">Payment</span>
  </li>
</ol>`,
      },
    ],
    source: `{{-- Progress through a form in steps. See /styleguide for examples. --}}
@props(['steps' => [], 'current' => 1])

<ol {{ $attributes->merge(['class' => 'd-flex flex-wrap align-items-center gap-2 list-unstyled mb-4']) }}>
    @foreach ($steps as $label)
        @php
            $n = $loop->iteration;
            $done = $n < (int) $current;
            $now = $n === (int) $current;
        @endphp
        <li class="d-flex align-items-center gap-2" @if ($now) aria-current="step" @endif>
            <span @class(['badge rounded-pill', 'text-bg-primary' => $done || $now, 'bg-body-secondary text-body-secondary border' => ! $done && ! $now])>
                {{ $done ? '✓' : $n }}
            </span>
            <span @class(['fw-semibold' => $now, 'text-body-secondary' => ! $done && ! $now])>{{ $label }}</span>
        </li>
        @unless ($loop->last)
            <li class="flex-grow-1 border-top" role="presentation"></li>
        @endunless
    @endforeach
</ol>
`,
  },
];
