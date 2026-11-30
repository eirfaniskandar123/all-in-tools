import type { KitComponent } from "./types";

export const LAYOUT: KitComponent[] = [
  {
    id: "auth-layout",
    name: "Login page layout",
    tag: "x-ui.auth-layout",
    category: "layout",
    desc: "A page with one centred card, for login, register and forgot-password pages. Loads your theme like the page layout does.",
    htmlDesc: "A page with one centred card, for login and register pages.",
    props: [
      ["title", "app name", "Text in the browser tab."],
      ["heading", "none", "Heading at the top of the card."],
      ["footer", "slot", "Text under the card, like a link to register, in <x-slot:footer>."],
    ],
    examples: () => [
      {
        title: "Log in",
        note: "Shown here without the outer page.",
        blade: `<x-ui.auth-layout title="Log in" heading="Log in to Acme Shop">
    <form method="POST" action="{{ route('login') }}">
        @csrf
        <x-ui.input name="email" label="Email" type="email" />
        <x-ui.input name="password" label="Password" type="password" />
        <x-ui.checkbox name="remember" label="Keep me logged in" />
        <x-ui.button type="submit" block>Log in</x-ui.button>
    </form>

    <x-slot:footer>
        No account? <a href="{{ route('register') }}">Create one</a>
    </x-slot>
</x-ui.auth-layout>`,
        live: `<div class="row justify-content-center">
    <div class="col-sm-10 col-md-8 col-lg-6">
        <x-ui.card title="Log in to Acme Shop">
            <x-ui.input name="sg_login_email" label="Email" type="email" />
            <x-ui.input name="sg_login_password" label="Password" type="password" />
            <x-ui.checkbox name="sg_remember" label="Keep me logged in" />
            <x-ui.button block>Log in</x-ui.button>
        </x-ui.card>
        <p class="text-center small text-body-secondary mt-3 mb-0">No account? <a href="#">Create one</a></p>
    </div>
</div>`,
        html: `<div class="bg-body-tertiary py-5 px-3">
  <div class="mx-auto" style="max-width: 26rem">
    <div class="text-center mb-4"><a href="#" class="h4 fw-semibold text-body text-decoration-none">Acme Shop</a></div>
    <div class="card">
      <div class="card-header bg-transparent fw-semibold">Log in to Acme Shop</div>
      <div class="card-body">
        <div class="mb-3"><label for="email" class="form-label">Email</label><input type="email" id="email" class="form-control"></div>
        <div class="mb-3"><label for="password" class="form-label">Password</label><input type="password" id="password" class="form-control"></div>
        <div class="mb-3 form-check"><input type="checkbox" id="remember" class="form-check-input"><label for="remember" class="form-check-label">Keep me logged in</label></div>
        <button type="submit" class="btn btn-primary w-100">Log in</button>
      </div>
    </div>
    <p class="text-center small text-body-secondary mt-3 mb-0">No account? <a href="#">Create one</a></p>
  </div>
</div>`,
      },
    ],
    layoutOnly: true,
    source: "", // built per project by authLayoutBlade()
  },
  {
    id: "offcanvas",
    name: "Side panel",
    tag: "x-ui.offcanvas",
    category: "layout",
    desc: "A panel that slides in from the side, for filters or a phone menu. Open it from any button with data-bs-toggle=\"offcanvas\".",
    htmlDesc: "A panel that slides in from the side (needs Bootstrap's JavaScript).",
    props: [
      ["id", "required", 'A unique name. The button uses the same name: data-bs-target="#filters".'],
      ["title", "required", "Heading of the panel."],
      ["placement", "end", "end (right), start (left), top or bottom."],
    ],
    examples: () => [
      {
        title: "Filters",
        note: "Click the button to open it. The preview shows it open.",
        blade: `<x-ui.button variant="secondary" outline data-bs-toggle="offcanvas" data-bs-target="#filters">
    Filters
</x-ui.button>

<x-ui.offcanvas id="filters" title="Filters">
    <x-ui.select name="status" label="Status" :options="['paid' => 'Paid', 'pending' => 'Pending']" placeholder="Any" />
    <x-ui.button block>Show results</x-ui.button>
</x-ui.offcanvas>`,
        live: `<x-ui.button variant="secondary" outline data-bs-toggle="offcanvas" data-bs-target="#sg-filters">Filters</x-ui.button>
<x-ui.offcanvas id="sg-filters" title="Filters">
    <x-ui.select name="sg_filter_status" label="Status" :options="['paid' => 'Paid', 'pending' => 'Pending']" placeholder="Any" />
    <x-ui.button block>Show results</x-ui.button>
</x-ui.offcanvas>`,
        html: `<div class="offcanvas offcanvas-end show position-static border rounded-3" tabindex="-1" aria-labelledby="filters-title">
  <div class="offcanvas-header border-bottom">
    <h2 class="offcanvas-title h5" id="filters-title">Filters</h2>
    <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
  </div>
  <div class="offcanvas-body">
    <div class="mb-3"><label for="status" class="form-label">Status</label><select id="status" class="form-select"><option>Any</option><option>Paid</option><option>Pending</option></select></div>
    <button type="button" class="btn btn-primary w-100">Show results</button>
  </div>
</div>`,
      },
    ],
    source: `{{-- Panel that slides in from the side. See /styleguide for examples. --}}
@props(['id', 'title', 'placement' => 'end'])

<div class="offcanvas offcanvas-{{ $placement }}" tabindex="-1" id="{{ $id }}" aria-labelledby="{{ $id }}-title" {{ $attributes->except('id') }}>
    <div class="offcanvas-header border-bottom">
        <h2 class="offcanvas-title h5" id="{{ $id }}-title">{{ $title }}</h2>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body">
        {{ $slot }}
    </div>
</div>
`,
  },
  {
    id: "divider",
    name: "Divider",
    tag: "x-ui.divider",
    category: "layout",
    desc: "A line between parts of a page, with optional text in the middle, like \"or\".",
    props: [],
    examples: () => [
      {
        title: "Plain and with text",
        blade: `<x-ui.divider />\n<x-ui.divider>or</x-ui.divider>`,
        html: `<hr class="my-4">
<div class="d-flex align-items-center gap-3 my-4 small text-body-secondary" role="separator">
  <hr class="flex-grow-1 m-0"><span>or</span><hr class="flex-grow-1 m-0">
</div>`,
      },
    ],
    source: `{{-- A line, with optional text in the middle. See /styleguide for examples. --}}
@if ($slot->isEmpty())
    <hr {{ $attributes->merge(['class' => 'my-4']) }}>
@else
    <div role="separator" {{ $attributes->merge(['class' => 'd-flex align-items-center gap-3 my-4 small text-body-secondary']) }}>
        <hr class="flex-grow-1 m-0"><span>{{ $slot }}</span><hr class="flex-grow-1 m-0">
    </div>
@endif
`,
  },
];
