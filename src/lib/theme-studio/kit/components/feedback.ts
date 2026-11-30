import type { KitComponent } from "./types";

export const FEEDBACK: KitComponent[] = [
  {
    id: "alert",
    name: "Alert",
    tag: "x-ui.alert",
    category: "feedback",
    desc: "A message box. Leave it empty and it shows your flash message from the controller, for example return back()->with('success', 'Order saved.').",
    htmlDesc: "A message box for success, warning and error messages, with an optional close button.",
    props: [
      ["type", "success", 'success, danger, warning, info, or any colour in your theme. Left empty, type="danger" shows session(\'error\').'],
      ["title", "none", "A bold first line."],
      ["dismissible", "true", "Shows a close button."],
    ],
    examples: () => [
      {
        title: "Types",
        blade: `<x-ui.alert type="success">Order #1042 was saved.</x-ui.alert>
<x-ui.alert type="info" :dismissible="false">Prices include tax.</x-ui.alert>
<x-ui.alert type="warning" :dismissible="false">Stock is low for 3 items.</x-ui.alert>
<x-ui.alert type="danger" :dismissible="false">The payment didn't go through.</x-ui.alert>`,
        html: `<div class="alert alert-success alert-dismissible fade show" role="alert">
  Order #1042 was saved.
  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
</div>
<div class="alert alert-info" role="alert">Prices include tax.</div>
<div class="alert alert-warning" role="alert">Stock is low for 3 items.</div>
<div class="alert alert-danger" role="alert">The payment didn't go through.</div>`,
      },
      {
        title: "With a title",
        blade: `<x-ui.alert type="warning" title="Check the address" :dismissible="false">
    The postcode doesn't match the city.
</x-ui.alert>`,
        html: `<div class="alert alert-warning" role="alert">
  <div class="fw-semibold">Check the address</div>
  The postcode doesn't match the city.
</div>`,
      },
    ],
    usage: `{{-- In your controller --}}
return back()->with('success', 'Order #1042 was saved.');

{{-- In the page: an empty alert shows the flash message --}}
<x-ui.alert type="success" />`,
    source: `{{-- Alert. Left empty, it shows the flash message from the session. See /styleguide for examples. --}}
@props(['type' => 'success', 'title' => null, 'dismissible' => true])

@php
    $key = $type === 'danger' ? 'error' : $type;
    $text = $slot->isEmpty() ? session($key) : $slot;
@endphp

@if ($text)
    <div role="alert" {{ $attributes->class(['alert', 'alert-' . $type, 'alert-dismissible fade show' => $dismissible]) }}>
        @if ($title)
            <div class="fw-semibold">{{ $title }}</div>
        @endif
        {{ $text }}
        @if ($dismissible)
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        @endif
    </div>
@endif
`,
  },
  {
    id: "flash",
    name: "Flash messages",
    tag: "x-ui.flash",
    category: "feedback",
    desc: "Every flash message in one line: success, error, warning and info from the session, plus a note when the form has validation errors. The page layout already has it.",
    htmlDesc: "The messages to show at the top of a page after an action.",
    props: [
      ["success / error / warning / info", "session", "Show this text instead of the session message."],
      ["summary", "true", 'Add "Please fix the errors below" when validation fails.'],
    ],
    examples: () => [
      {
        title: "After saving",
        note: "In a real page the text comes from the session. Here it's passed in to show it.",
        blade: `<x-ui.flash success="Order #1042 was saved." warning="2 items are on back order." />`,
        html: `<div class="alert alert-success alert-dismissible fade show" role="alert">
  Order #1042 was saved.
  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
</div>
<div class="alert alert-warning alert-dismissible fade show" role="alert">
  2 items are on back order.
  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
</div>`,
      },
    ],
    usage: `{{-- In your controller: any of success, error, warning, info --}}
return redirect()->route('orders.index')->with('success', 'Order #1042 was saved.');

{{-- In the page (x-ui.layout already includes this) --}}
<x-ui.flash />`,
    source: `{{-- All flash messages from the session, and a validation summary. See /styleguide for examples. --}}
@props(['success' => null, 'error' => null, 'warning' => null, 'info' => null, 'summary' => true])

@php
    $messages = array_filter([
        'success' => $success ?? session('success'),
        'danger' => $error ?? session('error'),
        'warning' => $warning ?? session('warning'),
        'info' => $info ?? session('info'),
    ]);
@endphp

@foreach ($messages as $type => $text)
    <x-ui.alert :type="$type">{{ $text }}</x-ui.alert>
@endforeach

@if ($summary && $errors->any())
    <x-ui.alert type="danger">
        {{ $errors->count() === 1 ? 'Please fix the error below.' : 'Please fix the ' . $errors->count() . ' errors below.' }}
    </x-ui.alert>
@endif
`,
  },
  {
    id: "toast",
    name: "Toast",
    tag: "x-ui.toast",
    category: "feedback",
    desc: "A small message in the corner of the screen that goes away by itself. Good for quick confirmations like \"Copied\" or \"Saved\".",
    htmlDesc: "A small message in the corner of the screen.",
    props: [
      ["title", "none", "A header with the title and a close button."],
      ["color", "none", "A colour from your theme for the whole toast."],
      ["autohide", "true", "Hides it after 5 seconds."],
      ["fixed", "true", "Puts it in the bottom-right corner of the screen."],
      ["session", "none", "Show this session flash message, like session=\"success\"."],
    ],
    examples: () => [
      {
        title: "Basic and with a title",
        note: 'Shown in place here. In a page, leave out :fixed="false" so it sits in the corner.',
        blade: `<x-ui.toast :fixed="false" :autohide="false">Link copied.</x-ui.toast>

<x-ui.toast title="Order saved" :fixed="false" :autohide="false">
    Order #1042 is ready to ship.
</x-ui.toast>`,
        html: `<div class="toast show" role="status" aria-live="polite" aria-atomic="true">
  <div class="d-flex">
    <div class="toast-body">Link copied.</div>
    <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
  </div>
</div>
<div class="toast show mt-2" role="status" aria-live="polite" aria-atomic="true">
  <div class="toast-header">
    <strong class="me-auto">Order saved</strong>
    <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
  </div>
  <div class="toast-body">Order #1042 is ready to ship.</div>
</div>`,
      },
      {
        title: "In a colour",
        blade: `<x-ui.toast color="success" :fixed="false" :autohide="false">Payment received.</x-ui.toast>`,
        html: `<div class="toast show text-bg-success border-0" role="status" aria-live="polite" aria-atomic="true">
  <div class="d-flex">
    <div class="toast-body">Payment received.</div>
    <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
  </div>
</div>`,
      },
    ],
    usage: `{{-- Controller --}}
return back()->with('success', 'Saved.');

{{-- Page: shows the flash message as a toast --}}
<x-ui.toast session="success" />`,
    source: `{{-- Toast: a small message that hides itself. See /styleguide for examples. --}}
@props(['title' => null, 'color' => null, 'autohide' => true, 'fixed' => true, 'session' => null])

@php
    $text = $slot->isEmpty() && $session ? session($session) : $slot;
    $id = $attributes->get('id', 'toast-' . uniqid());
@endphp

@if ($session === null || $text)
    <div @class(['toast-container position-fixed bottom-0 end-0 p-3' => $fixed])>
        <div id="{{ $id }}" role="status" aria-live="polite" aria-atomic="true"
            {{ $attributes->except('id')->class(['toast show', 'text-bg-' . $color . ' border-0' => $color]) }}>
            @if ($title)
                <div class="toast-header">
                    <strong class="me-auto">{{ $title }}</strong>
                    <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
                <div class="toast-body">{{ $text }}</div>
            @else
                <div class="d-flex">
                    <div class="toast-body">{{ $text }}</div>
                    <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            @endif
        </div>
    </div>
    @if ($autohide)
        <script>setTimeout(() => document.getElementById(@json($id))?.classList.remove('show'), 5000);</script>
    @endif
@endif
`,
  },
  {
    id: "spinner",
    name: "Spinner",
    tag: "x-ui.spinner",
    category: "feedback",
    desc: "Shows that something is loading. Screen readers hear the label.",
    props: [
      ["color", "none", "A colour from your theme. Without it, it uses the text colour."],
      ["size", "none", "sm for small, for example inside a button."],
      ["type", "border", "border for a spinning ring, grow for a pulsing dot."],
      ["label", "Loading…", "What screen readers say."],
    ],
    examples: () => [
      {
        title: "Types and colours",
        blade: `<x-ui.spinner color="primary" />
<x-ui.spinner color="success" type="grow" />
<x-ui.spinner size="sm" />`,
        html: `<div class="d-flex align-items-center gap-3">
  <span class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading…</span></span>
  <span class="spinner-grow text-success" role="status"><span class="visually-hidden">Loading…</span></span>
  <span class="spinner-border spinner-border-sm" role="status"><span class="visually-hidden">Loading…</span></span>
</div>`,
      },
      {
        title: "In a button",
        blade: `<x-ui.button disabled>
    <x-ui.spinner size="sm" label="Saving" /> Saving…
</x-ui.button>`,
        html: `<button type="button" class="btn btn-primary" disabled>
  <span class="spinner-border spinner-border-sm" role="status"><span class="visually-hidden">Saving</span></span> Saving…
</button>`,
      },
    ],
    source: `{{-- Loading spinner. See /styleguide for examples. --}}
@props(['color' => null, 'size' => null, 'type' => 'border', 'label' => 'Loading…'])

<span role="status" {{ $attributes->class(['spinner-' . $type, 'spinner-' . $type . '-' . $size => $size, 'text-' . $color => $color]) }}>
    <span class="visually-hidden">{{ $label }}</span>
</span>
`,
  },
  {
    id: "skeleton",
    name: "Loading placeholder",
    tag: "x-ui.skeleton",
    category: "feedback",
    desc: "Grey bars in the shape of text, shown while content loads, so the page doesn't jump when it arrives.",
    props: [
      ["lines", "3", "How many bars."],
      ["animation", "glow", "glow or wave."],
    ],
    examples: () => [
      {
        title: "In a card",
        blade: `<x-ui.card>
    <x-ui.skeleton lines="4" />
</x-ui.card>`,
        html: `<div class="card">
  <div class="card-body">
    <div class="placeholder-glow" role="status">
      <span class="visually-hidden">Loading…</span>
      <span class="placeholder col-12" aria-hidden="true"></span>
      <span class="placeholder col-10" aria-hidden="true"></span>
      <span class="placeholder col-8" aria-hidden="true"></span>
      <span class="placeholder col-11" aria-hidden="true"></span>
    </div>
  </div>
</div>`,
      },
    ],
    source: `{{-- Loading placeholder bars. See /styleguide for examples. --}}
@props(['lines' => 3, 'animation' => 'glow'])

@php
    $widths = [12, 10, 8, 11, 6, 9];
@endphp

<div role="status" {{ $attributes->class(['placeholder-' . $animation]) }}>
    <span class="visually-hidden">Loading…</span>
    @for ($i = 0; $i < $lines; $i++)
        <span class="placeholder col-{{ $widths[$i % count($widths)] }}" aria-hidden="true"></span>
    @endfor
</div>
`,
  },
  {
    id: "tooltip",
    name: "Tooltip",
    tag: "x-ui.tooltip",
    category: "feedback",
    desc: "A short hint that appears when you point at or tab to something. It needs no JavaScript: the look is in your theme file.",
    props: [
      ["text", "required", "The hint."],
      ["placement", "top", "top or bottom."],
    ],
    examples: () => [
      {
        title: "On a button and on text",
        blade: `<x-ui.tooltip text="Sends the receipt again">
    <x-ui.button variant="secondary" outline>Resend</x-ui.button>
</x-ui.tooltip>

<x-ui.tooltip text="Stock keeping unit" placement="bottom">
    <span class="text-decoration-underline" tabindex="0">SKU</span>
</x-ui.tooltip>`,
        html: `<div class="d-flex align-items-center gap-4 pt-4 pb-4">
  <span class="pt-tooltip" data-pt-tooltip="Sends the receipt again" data-pt-placement="top">
    <button type="button" class="btn btn-outline-secondary">Resend</button>
    <span class="visually-hidden">(Sends the receipt again)</span>
  </span>
  <span class="pt-tooltip" data-pt-tooltip="Stock keeping unit" data-pt-placement="bottom">
    <span class="text-decoration-underline" tabindex="0">SKU</span>
    <span class="visually-hidden">(Stock keeping unit)</span>
  </span>
</div>`,
      },
    ],
    source: `{{-- Tooltip without JavaScript. The look is in your theme file (pt-tooltip). See /styleguide for examples. --}}
@props(['text', 'placement' => 'top'])

<span data-pt-tooltip="{{ $text }}" data-pt-placement="{{ $placement }}" {{ $attributes->class(['pt-tooltip']) }}>
    {{ $slot }}
    <span class="visually-hidden">({{ $text }})</span>
</span>
`,
  },
];
