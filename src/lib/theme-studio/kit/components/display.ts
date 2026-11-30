import type { KitComponent } from "./types";

const INBOX_SVG = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>`;

export const DISPLAY: KitComponent[] = [
  {
    id: "stat",
    name: "Stat card",
    tag: "x-ui.stat",
    category: "display",
    desc: "A number for a dashboard, like today's sales, with an optional change that turns green or red by itself.",
    props: [
      ["label", "required", "What the number is."],
      ["value", "required", "The number, already formatted."],
      ["change", "none", 'Change since last time, like "+12%" or "-3". A minus makes it red.'],
      ["hint", "none", 'Small text after the change, like "vs last month".'],
      ["href", "none", "Makes the card a link, for example to the full report. It lifts on hover when motion is on."],
    ],
    examples: () => [
      {
        title: "A row of stats",
        blade: `<div class="row g-3">
    <div class="col-sm-4"><x-ui.stat label="Sales today" value="RM 4,280" change="+12%" hint="vs yesterday" href="#" /></div>
    <div class="col-sm-4"><x-ui.stat label="Orders" value="36" change="-3" hint="vs yesterday" /></div>
    <div class="col-sm-4"><x-ui.stat label="New customers" value="8" /></div>
</div>`,
        html: `<div class="row g-3">
  <div class="col-sm-4">
    <a href="#" class="card h-100 pt-card-link text-reset text-decoration-none"><div class="card-body">
      <div class="small text-body-secondary">Sales today</div>
      <div class="fs-3 fw-semibold">RM 4,280</div>
      <div class="small"><span class="text-success fw-medium">▲ +12%</span> <span class="text-body-secondary">vs yesterday</span></div>
    </div></a>
  </div>
  <div class="col-sm-4">
    <div class="card h-100"><div class="card-body">
      <div class="small text-body-secondary">Orders</div>
      <div class="fs-3 fw-semibold">36</div>
      <div class="small"><span class="text-danger fw-medium">▼ -3</span> <span class="text-body-secondary">vs yesterday</span></div>
    </div></div>
  </div>
  <div class="col-sm-4">
    <div class="card h-100"><div class="card-body">
      <div class="small text-body-secondary">New customers</div>
      <div class="fs-3 fw-semibold">8</div>
    </div></div>
  </div>
</div>`,
      },
    ],
    usage: `<x-ui.stat label="Sales today" :value="'RM ' . number_format($salesToday, 2)" :change="$change . '%'" hint="vs yesterday" />`,
    source: `{{-- A dashboard number. See /styleguide for examples. --}}
@props(['label', 'value', 'change' => null, 'hint' => null, 'href' => null])

@php
    $down = $change !== null && str_starts_with(trim((string) $change), '-');
@endphp

<{{ $href ? 'a' : 'div' }} @if ($href) href="{{ $href }}" @endif
    {{ $attributes->class(['card h-100', 'pt-card-link text-reset text-decoration-none' => $href]) }}>
    <div class="card-body">
        <div class="small text-body-secondary">{{ $label }}</div>
        <div class="fs-3 fw-semibold">{{ $value }}</div>
        @if ($change !== null || $hint)
            <div class="small">
                @if ($change !== null)
                    <span @class(['fw-medium', 'text-danger' => $down, 'text-success' => ! $down])>{{ $down ? '▼' : '▲' }} {{ $change }}</span>
                @endif
                @if ($hint)
                    <span class="text-body-secondary">{{ $hint }}</span>
                @endif
            </div>
        @endif
    </div>
</{{ $href ? 'a' : 'div' }}>
`,
  },
  {
    id: "avatar",
    name: "Avatar",
    tag: "x-ui.avatar",
    category: "display",
    desc: "A round picture of a person, or their initials when there is no picture.",
    props: [
      ["name", "required", "The person's name. Used for the initials and the picture's alt text."],
      ["src", "none", "Picture URL."],
      ["size", "md", "sm, md or lg."],
      ["color", "primary", "Background colour for the initials."],
    ],
    examples: () => [
      {
        title: "Initials and sizes",
        blade: `<x-ui.avatar name="Aisyah Rahman" size="sm" />
<x-ui.avatar name="Daniel Lim" color="success" />
<x-ui.avatar name="Mei Ling Tan" color="warning" size="lg" />`,
        html: `<div class="d-flex align-items-center gap-2">
  <span class="pt-avatar pt-avatar-sm text-bg-primary" role="img" aria-label="Aisyah Rahman">AR</span>
  <span class="pt-avatar text-bg-success" role="img" aria-label="Daniel Lim">DL</span>
  <span class="pt-avatar pt-avatar-lg text-bg-warning" role="img" aria-label="Mei Ling Tan">MT</span>
</div>`,
      },
    ],
    usage: `<x-ui.avatar :name="$user->name" :src="$user->photo_url" />`,
    source: `{{-- Round picture, or initials. The look is in your theme file (pt-avatar). See /styleguide for examples. --}}
@props(['name', 'src' => null, 'size' => 'md', 'color' => 'primary'])

@php
    $words = preg_split('/\\s+/', trim($name));
    $initials = mb_strtoupper(mb_substr($words[0] ?? '', 0, 1) . (count($words) > 1 ? mb_substr(end($words), 0, 1) : ''));
    $classes = ['pt-avatar', 'pt-avatar-' . $size => $size !== 'md'];
@endphp

@if ($src)
    <img src="{{ $src }}" alt="{{ $name }}" {{ $attributes->class([...$classes, 'object-fit-cover']) }}>
@else
    <span role="img" aria-label="{{ $name }}" {{ $attributes->class([...$classes, 'text-bg-' . $color]) }}>{{ $initials }}</span>
@endif
`,
  },
  {
    id: "details",
    name: "Details list",
    tag: "x-ui.details",
    category: "display",
    desc: "Labels and values side by side, for show pages like an order's details. Empty values show a dash.",
    props: [["items", "[]", "Label => value. For a badge or a link as the value, use the slot with <dt> and <dd> instead."]],
    examples: () => [
      {
        title: "In a card",
        blade: `<x-ui.card title="Order #1042">
    <x-ui.details :items="[
        'Customer' => 'Aisyah Rahman',
        'Email' => 'aisyah@example.com',
        'Delivery' => 'Express',
        'Notes' => null,
    ]" />
</x-ui.card>`,
        html: `<div class="card">
  <div class="card-header">Order #1042</div>
  <div class="card-body">
    <dl class="row mb-0">
      <dt class="col-sm-4 fw-normal text-body-secondary">Customer</dt><dd class="col-sm-8">Aisyah Rahman</dd>
      <dt class="col-sm-4 fw-normal text-body-secondary">Email</dt><dd class="col-sm-8">aisyah@example.com</dd>
      <dt class="col-sm-4 fw-normal text-body-secondary">Delivery</dt><dd class="col-sm-8">Express</dd>
      <dt class="col-sm-4 fw-normal text-body-secondary">Notes</dt><dd class="col-sm-8 mb-0">—</dd>
    </dl>
  </div>
</div>`,
      },
    ],
    usage: `<x-ui.details :items="[
    'Customer' => $order->customer_name,
    'Placed' => $order->created_at->format('j M Y, g:i a'),
    'Total' => 'RM ' . number_format($order->total, 2),
]" />`,
    source: `{{-- Labels and values. See /styleguide for examples. --}}
@props(['items' => []])

<dl {{ $attributes->merge(['class' => 'row mb-0']) }}>
    @foreach ($items as $label => $value)
        <dt class="col-sm-4 fw-normal text-body-secondary">{{ $label }}</dt>
        <dd @class(['col-sm-8', 'mb-0' => $loop->last])>{{ filled($value) ? $value : '—' }}</dd>
    @endforeach
    {{ $slot }}
</dl>
`,
  },
  {
    id: "list-group",
    name: "List group",
    tag: "x-ui.list-group",
    category: "display",
    desc: "A list in a box, for settings menus or short lists. Give it items, or fill it yourself with list-group-item lines.",
    props: [
      ["items", "[]", "Text => link (or a plain list of text)."],
      ["active", "none", "The text of the current item."],
      ["flush", "false", "No outer border, for use inside a card."],
    ],
    examples: () => [
      {
        title: "Links",
        blade: `<x-ui.list-group active="Profile" :items="['Profile' => '#', 'Password' => '#', 'Notifications' => '#']" />`,
        html: `<div class="list-group">
  <a href="#" class="list-group-item list-group-item-action active" aria-current="true">Profile</a>
  <a href="#" class="list-group-item list-group-item-action">Password</a>
  <a href="#" class="list-group-item list-group-item-action">Notifications</a>
</div>`,
      },
      {
        title: "Your own lines",
        blade: `<x-ui.list-group>
    <div class="list-group-item d-flex justify-content-between">Aisyah Rahman <x-ui.badge color="success">Paid</x-ui.badge></div>
    <div class="list-group-item d-flex justify-content-between">Daniel Lim <x-ui.badge color="warning">Pending</x-ui.badge></div>
</x-ui.list-group>`,
        html: `<div class="list-group">
  <div class="list-group-item d-flex justify-content-between">Aisyah Rahman <span class="badge text-bg-success">Paid</span></div>
  <div class="list-group-item d-flex justify-content-between">Daniel Lim <span class="badge text-bg-warning">Pending</span></div>
</div>`,
      },
    ],
    source: `{{-- List in a box. See /styleguide for examples. --}}
@props(['items' => [], 'active' => null, 'flush' => false])

<div {{ $attributes->class(['list-group', 'list-group-flush' => $flush]) }}>
    @foreach ($items as $key => $value)
        @php
            [$text, $url] = is_string($key) ? [$key, $value] : [$value, null];
            $on = $active !== null && $active === $text;
        @endphp
        @if ($url)
            <a href="{{ $url }}" @if ($on) aria-current="true" @endif
                @class(['list-group-item list-group-item-action', 'active' => $on])>{{ $text }}</a>
        @else
            <div @class(['list-group-item', 'active' => $on])>{{ $text }}</div>
        @endif
    @endforeach
    {{ $slot }}
</div>
`,
  },
  {
    id: "accordion",
    name: "Accordion",
    tag: "x-ui.accordion",
    category: "display",
    desc: "Sections that open and close, for FAQs or long forms. Fill it with x-ui.accordion-item.",
    htmlDesc: "Sections that open and close (needs Bootstrap's JavaScript).",
    props: [["flush", "false", "No outer border and corners, for use inside a card."]],
    examples: () => [
      {
        title: "FAQ",
        blade: `<x-ui.accordion>
    <x-ui.accordion-item title="When will my order arrive?" open>
        Standard delivery takes 3 to 5 working days.
    </x-ui.accordion-item>
    <x-ui.accordion-item title="Can I change my address?">
        Yes, until the order is shipped.
    </x-ui.accordion-item>
</x-ui.accordion>`,
        html: `<div class="accordion">
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button type="button" class="accordion-button" data-bs-toggle="collapse" data-bs-target="#faq-1" aria-expanded="true" aria-controls="faq-1">When will my order arrive?</button>
    </h2>
    <div id="faq-1" class="accordion-collapse collapse show">
      <div class="accordion-body">Standard delivery takes 3 to 5 working days.</div>
    </div>
  </div>
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button type="button" class="accordion-button collapsed" data-bs-toggle="collapse" data-bs-target="#faq-2" aria-expanded="false" aria-controls="faq-2">Can I change my address?</button>
    </h2>
    <div id="faq-2" class="accordion-collapse collapse">
      <div class="accordion-body">Yes, until the order is shipped.</div>
    </div>
  </div>
</div>`,
      },
    ],
    source: `{{-- Sections that open and close. Fill it with x-ui.accordion-item. See /styleguide for examples. --}}
@props(['flush' => false])

<div {{ $attributes->class(['accordion', 'accordion-flush' => $flush]) }}>
    {{ $slot }}
</div>
`,
  },
  {
    id: "accordion-item",
    name: "Accordion item",
    tag: "x-ui.accordion-item",
    category: "display",
    desc: "One section of an accordion. Anything can go inside, even a form.",
    htmlDesc: "One section of an accordion.",
    props: [
      ["title", "required", "The heading you click."],
      ["open", "false", "Open at the start."],
    ],
    examples: () => [
      {
        title: "With a form inside",
        blade: `<x-ui.accordion>
    <x-ui.accordion-item title="Billing address" open>
        <x-ui.input name="billing_street" label="Street" />
    </x-ui.accordion-item>
</x-ui.accordion>`,
        live: `<x-ui.accordion>
    <x-ui.accordion-item title="Billing address" open>
        <x-ui.input name="sg_billing_street" label="Street" />
    </x-ui.accordion-item>
</x-ui.accordion>`,
        html: `<div class="accordion">
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button type="button" class="accordion-button" data-bs-toggle="collapse" data-bs-target="#billing" aria-expanded="true" aria-controls="billing">Billing address</button>
    </h2>
    <div id="billing" class="accordion-collapse collapse show">
      <div class="accordion-body">
        <div class="mb-3">
          <label for="billing_street" class="form-label">Street</label>
          <input type="text" id="billing_street" name="billing_street" value="" class="form-control">
        </div>
      </div>
    </div>
  </div>
</div>`,
      },
    ],
    source: `{{-- One section of x-ui.accordion. See /styleguide for examples. --}}
@props(['title', 'open' => false])

@php
    $id = $attributes->get('id', 'acc-' . substr(md5($title), 0, 8));
@endphp

<div {{ $attributes->except('id')->merge(['class' => 'accordion-item']) }}>
    <h2 class="accordion-header">
        <button type="button" data-bs-toggle="collapse" data-bs-target="#{{ $id }}"
            aria-expanded="{{ $open ? 'true' : 'false' }}" aria-controls="{{ $id }}"
            @class(['accordion-button', 'collapsed' => ! $open])>{{ $title }}</button>
    </h2>
    <div id="{{ $id }}" @class(['accordion-collapse collapse', 'show' => $open])>
        <div class="accordion-body">{{ $slot }}</div>
    </div>
</div>
`,
  },
  {
    id: "timeline",
    name: "Timeline",
    tag: "x-ui.timeline",
    category: "display",
    desc: "Events in order, like an order's history or an activity log.",
    props: [["items", "[]", "Each item: ['title' => …, 'time' => …, 'text' => …, 'color' => …]. Only title is needed."]],
    examples: () => [
      {
        title: "Order history",
        blade: `<x-ui.timeline :items="[
    ['title' => 'Order placed', 'time' => '10:02', 'text' => 'Paid by card.'],
    ['title' => 'Packed', 'time' => '13:40', 'color' => 'info'],
    ['title' => 'Shipped', 'time' => 'Tomorrow', 'color' => 'secondary', 'text' => 'Tracking number will appear here.'],
]" />`,
        html: `<ol class="pt-timeline">
  <li>
    <span class="pt-timeline-dot bg-primary" aria-hidden="true"></span>
    <div class="d-flex flex-wrap justify-content-between gap-2"><span class="fw-semibold">Order placed</span><span class="small text-body-secondary">10:02</span></div>
    <div class="small text-body-secondary">Paid by card.</div>
  </li>
  <li>
    <span class="pt-timeline-dot bg-info" aria-hidden="true"></span>
    <div class="d-flex flex-wrap justify-content-between gap-2"><span class="fw-semibold">Packed</span><span class="small text-body-secondary">13:40</span></div>
  </li>
  <li>
    <span class="pt-timeline-dot bg-secondary" aria-hidden="true"></span>
    <div class="d-flex flex-wrap justify-content-between gap-2"><span class="fw-semibold">Shipped</span><span class="small text-body-secondary">Tomorrow</span></div>
    <div class="small text-body-secondary">Tracking number will appear here.</div>
  </li>
</ol>`,
      },
    ],
    usage: `<x-ui.timeline :items="$order->events->map(fn ($e) => [
    'title' => $e->title,
    'time' => $e->created_at->diffForHumans(),
])->all()" />`,
    source: `{{-- Events in order. The line and dots are in your theme file (pt-timeline). See /styleguide for examples. --}}
@props(['items' => []])

<ol {{ $attributes->merge(['class' => 'pt-timeline']) }}>
    @foreach ($items as $item)
        <li>
            <span class="pt-timeline-dot bg-{{ $item['color'] ?? 'primary' }}" aria-hidden="true"></span>
            <div class="d-flex flex-wrap justify-content-between gap-2">
                <span class="fw-semibold">{{ $item['title'] }}</span>
                @isset($item['time'])
                    <span class="small text-body-secondary">{{ $item['time'] }}</span>
                @endisset
            </div>
            @isset($item['text'])
                <div class="small text-body-secondary">{{ $item['text'] }}</div>
            @endisset
        </li>
    @endforeach
</ol>
`,
  },
  {
    id: "progress",
    name: "Progress bar",
    tag: "x-ui.progress",
    category: "display",
    desc: "How far along something is, like stock used or a goal reached. With a label it shows the percentage too.",
    props: [
      ["value", "required", "The amount done."],
      ["max", "100", "The amount when it's full."],
      ["label", "none", "Text above the bar, with the percentage."],
      ["color", "primary", "A colour from your theme."],
      ["size", "md", "sm for a thin bar."],
      ["striped", "false", "Striped and moving, for something happening now."],
    ],
    examples: () => [
      {
        title: "With a label",
        blade: `<x-ui.progress label="Monthly goal" value="68" />
<x-ui.progress label="Stock used" value="45" max="50" color="warning" size="sm" />
<x-ui.progress value="40" color="info" striped />`,
        html: `<div class="mb-3">
  <div class="d-flex justify-content-between small mb-1"><span>Monthly goal</span><span class="text-body-secondary">68%</span></div>
  <div class="progress" role="progressbar" aria-label="Monthly goal" aria-valuenow="68" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-bar bg-primary" style="width: 68%"></div>
  </div>
</div>
<div class="mb-3">
  <div class="d-flex justify-content-between small mb-1"><span>Stock used</span><span class="text-body-secondary">90%</span></div>
  <div class="progress pt-progress-sm" role="progressbar" aria-label="Stock used" aria-valuenow="45" aria-valuemin="0" aria-valuemax="50">
    <div class="progress-bar bg-warning" style="width: 90%"></div>
  </div>
</div>
<div class="mb-3">
  <div class="progress" role="progressbar" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-bar bg-info progress-bar-striped progress-bar-animated" style="width: 40%"></div>
  </div>
</div>`,
      },
    ],
    source: `{{-- Progress bar. The thin size is in your theme file (pt-progress-sm). See /styleguide for examples. --}}
@props(['value', 'max' => 100, 'label' => null, 'color' => 'primary', 'size' => 'md', 'striped' => false])

@php
    $percent = $max > 0 ? max(0, min(100, round($value / $max * 100))) : 0;
@endphp

<div {{ $attributes->merge(['class' => 'mb-3']) }}>
    @if ($label)
        <div class="d-flex justify-content-between small mb-1">
            <span>{{ $label }}</span><span class="text-body-secondary">{{ $percent }}%</span>
        </div>
    @endif
    <div role="progressbar" @if ($label) aria-label="{{ $label }}" @endif aria-valuenow="{{ $value }}" aria-valuemin="0" aria-valuemax="{{ $max }}"
        @class(['progress', 'pt-progress-sm' => $size === 'sm'])>
        <div @class(['progress-bar', 'bg-' . $color, 'progress-bar-striped progress-bar-animated' => $striped]) style="width: {{ $percent }}%"></div>
    </div>
</div>
`,
  },
  {
    id: "empty",
    name: "Empty state",
    tag: "x-ui.empty",
    category: "display",
    desc: "What to show when a list has nothing in it yet, with a button for the first step.",
    props: [
      ["title", "required", "Short heading."],
      ["action", "slot", "A button, in <x-slot:action>."],
    ],
    examples: () => [
      {
        title: "No orders yet",
        blade: `<x-ui.card>
    <x-ui.empty title="No orders yet">
        Orders appear here when customers check out.
        <x-slot:action>
            <x-ui.button href="#">Create an order</x-ui.button>
        </x-slot>
    </x-ui.empty>
</x-ui.card>`,
        html: `<div class="card">
  <div class="card-body">
    <div class="text-center py-5 px-3">
      <div class="text-body-tertiary mb-3">${INBOX_SVG}</div>
      <h3 class="h5 mb-1">No orders yet</h3>
      <p class="text-body-secondary mb-3">Orders appear here when customers check out.</p>
      <a href="#" class="btn btn-primary">Create an order</a>
    </div>
  </div>
</div>`,
      },
    ],
    usage: `@forelse ($orders as $order)
    {{-- … --}}
@empty
    <x-ui.empty title="No orders yet">
        Orders appear here when customers check out.
        <x-slot:action>
            <x-ui.button :href="route('orders.create')">Create an order</x-ui.button>
        </x-slot>
    </x-ui.empty>
@endforelse`,
    source: `{{-- Nothing here yet. See /styleguide for examples. --}}
@props(['title'])

<div {{ $attributes->merge(['class' => 'text-center py-5 px-3']) }}>
    <div class="text-body-tertiary mb-3">
        ${INBOX_SVG}
    </div>
    <h3 class="h5 mb-1">{{ $title }}</h3>
    @if ($slot->isNotEmpty())
        <p class="text-body-secondary mb-3">{{ $slot }}</p>
    @endif
    @isset($action)
        {{ $action }}
    @endisset
</div>
`,
  },
];
