import type { KitComponent } from "./types";

export const ACTIONS: KitComponent[] = [
  {
    id: "button-group",
    name: "Button group",
    tag: "x-ui.button-group",
    category: "actions",
    desc: "Buttons joined into one bar, for choices that belong together like Day, Week and Month.",
    props: [
      ["label", "required", "What the group is for, read by screen readers."],
      ["size", "none", "sm or lg for every button in it."],
      ["vertical", "false", "Stack the buttons."],
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.button-group label="Period">
    <x-ui.button variant="secondary" outline class="active" aria-pressed="true">Day</x-ui.button>
    <x-ui.button variant="secondary" outline>Week</x-ui.button>
    <x-ui.button variant="secondary" outline>Month</x-ui.button>
</x-ui.button-group>`,
        html: `<div class="btn-group" role="group" aria-label="Period">
  <button type="button" class="btn btn-outline-secondary active" aria-pressed="true">Day</button>
  <button type="button" class="btn btn-outline-secondary">Week</button>
  <button type="button" class="btn btn-outline-secondary">Month</button>
</div>`,
      },
    ],
    source: `{{-- Buttons joined into one bar. See /styleguide for examples. --}}
@props(['label', 'size' => null, 'vertical' => false])

<div role="group" aria-label="{{ $label }}"
    {{ $attributes->class([$vertical ? 'btn-group-vertical' : 'btn-group', 'btn-group-' . $size => $size]) }}>
    {{ $slot }}
</div>
`,
  },
  {
    id: "dropdown",
    name: "Dropdown menu",
    tag: "x-ui.dropdown",
    category: "actions",
    desc: "A button that opens a small menu, for actions that don't need their own button, like Edit, Duplicate and Delete. Fill it with x-ui.dropdown-item.",
    htmlDesc: "A button that opens a small menu (needs Bootstrap's JavaScript).",
    props: [
      ["label", "required", "Text on the button."],
      ["variant", "secondary", "Colour of the button."],
      ["outline", "true", "Outlined button."],
      ["size", "none", "sm or lg."],
      ["align", "start", "end makes the menu line up with the right edge of the button."],
    ],
    examples: () => [
      {
        title: "Row actions",
        note: "In the preview the menu is shown open.",
        blade: `<x-ui.dropdown label="Actions" size="sm">
    <x-ui.dropdown-item href="#">Edit</x-ui.dropdown-item>
    <x-ui.dropdown-item href="#">Duplicate</x-ui.dropdown-item>
    <li><hr class="dropdown-divider"></li>
    <x-ui.dropdown-item href="#" danger>Delete</x-ui.dropdown-item>
</x-ui.dropdown>`,
        html: `<div class="dropdown pb-5 mb-5">
  <button type="button" class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="true">Actions</button>
  <ul class="dropdown-menu show">
    <li><a class="dropdown-item" href="#">Edit</a></li>
    <li><a class="dropdown-item" href="#">Duplicate</a></li>
    <li><hr class="dropdown-divider"></li>
    <li><a class="dropdown-item text-danger" href="#">Delete</a></li>
  </ul>
</div>`,
      },
    ],
    usage: `<x-ui.dropdown label="Actions" size="sm" align="end">
    <x-ui.dropdown-item :href="route('orders.edit', $order)">Edit</x-ui.dropdown-item>
    <x-ui.dropdown-item :href="route('orders.destroy', $order)" method="DELETE" danger>Delete</x-ui.dropdown-item>
</x-ui.dropdown>`,
    source: `{{-- Button that opens a menu. Fill it with x-ui.dropdown-item. See /styleguide for examples. --}}
@props(['label', 'variant' => 'secondary', 'outline' => true, 'size' => null, 'align' => 'start'])

<div {{ $attributes->merge(['class' => 'dropdown']) }}>
    <button type="button" data-bs-toggle="dropdown" aria-expanded="false"
        @class(['btn dropdown-toggle', 'btn-' . ($outline ? 'outline-' : '') . $variant, 'btn-' . $size => $size])>
        {{ $label }}
    </button>
    <ul @class(['dropdown-menu', 'dropdown-menu-end' => $align === 'end'])>
        {{ $slot }}
    </ul>
</div>
`,
  },
  {
    id: "dropdown-item",
    name: "Dropdown item",
    tag: "x-ui.dropdown-item",
    category: "actions",
    desc: "One line in a dropdown menu. With method=\"POST\" or \"DELETE\" it becomes a small form with @csrf, so actions like Log out and Delete work from the menu.",
    htmlDesc: "One line in a dropdown menu.",
    props: [
      ["href", "required", "Where it goes, or where the form sends to."],
      ["method", "GET", "POST, PUT, PATCH or DELETE to send a form instead of opening a link."],
      ["danger", "false", "Red text, for actions like Delete."],
      ["active", "false", "Marks the current choice."],
    ],
    examples: () => [
      {
        title: "Link and form items",
        blade: `<x-ui.dropdown label="Aisyah">
    <x-ui.dropdown-item href="#" active>Profile</x-ui.dropdown-item>
    <x-ui.dropdown-item href="#" method="POST">Log out</x-ui.dropdown-item>
</x-ui.dropdown>`,
        html: `<div class="dropdown pb-5 mb-4">
  <button type="button" class="btn btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="true">Aisyah</button>
  <ul class="dropdown-menu show">
    <li><a class="dropdown-item active" aria-current="true" href="#">Profile</a></li>
    <li>
      <form method="POST" action="#" class="m-0">
        <input type="hidden" name="_token" value="…">
        <button type="submit" class="dropdown-item">Log out</button>
      </form>
    </li>
  </ul>
</div>`,
      },
    ],
    usage: `<x-ui.dropdown-item :href="route('logout')" method="POST">Log out</x-ui.dropdown-item>`,
    source: `{{-- One line in x-ui.dropdown. A method other than GET sends a form. See /styleguide for examples. --}}
@props(['href', 'method' => 'GET', 'danger' => false, 'active' => false])

@php
    $method = strtoupper($method);
    $classes = ['dropdown-item', 'text-danger' => $danger, 'active' => $active];
@endphp

<li>
    @if ($method === 'GET')
        <a href="{{ $href }}" @if ($active) aria-current="true" @endif {{ $attributes->class($classes) }}>{{ $slot }}</a>
    @else
        <form method="POST" action="{{ $href }}" class="m-0">
            @csrf
            @if ($method !== 'POST')
                @method($method)
            @endif
            <button type="submit" {{ $attributes->class($classes) }}>{{ $slot }}</button>
        </form>
    @endif
</li>
`,
  },
  {
    id: "confirm-delete",
    name: "Confirm delete",
    tag: "x-ui.confirm-delete",
    category: "actions",
    desc: "A Delete button that asks first. It opens a pop-up, and only the button in the pop-up sends the DELETE form, with @csrf and @method('DELETE') already in it.",
    htmlDesc: "A Delete button that asks first (needs Bootstrap's JavaScript).",
    props: [
      ["action", "required", "Where to send the delete, like route('orders.destroy', $order)."],
      ["title", "Delete this?", "Heading of the pop-up."],
      ["label", "Delete", "Text on both buttons."],
      ["size", "none", "sm for the button in a table row."],
    ],
    examples: () => [
      {
        title: "In a table row",
        note: "Click Delete to see the pop-up. Here it sends nowhere.",
        blade: `<x-ui.confirm-delete :action="route('orders.destroy', $order)" title="Delete order #1039?" size="sm">
    The customer was already refunded. This can't be undone.
</x-ui.confirm-delete>`,
        live: `<x-ui.confirm-delete action="#" title="Delete order #1039?" size="sm">
    The customer was already refunded. This can't be undone.
</x-ui.confirm-delete>`,
        html: `<button type="button" class="btn btn-danger btn-sm" data-bs-toggle="modal" data-bs-target="#confirm-delete-1">Delete</button>
<div class="modal position-static d-block mt-3" tabindex="-1">
  <div class="modal-dialog m-0">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title h5">Delete order #1039?</h2>
        <button type="button" class="btn-close" aria-label="Close"></button>
      </div>
      <div class="modal-body">The customer was already refunded. This can't be undone.</div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary">Keep it</button>
        <form method="POST" action="#" class="m-0">
          <input type="hidden" name="_method" value="DELETE">
          <button type="submit" class="btn btn-danger">Delete</button>
        </form>
      </div>
    </div>
  </div>
</div>`,
      },
    ],
    source: `{{-- Delete button that asks first, with the DELETE form ready. See /styleguide for examples. --}}
@props(['action', 'title' => 'Delete this?', 'label' => 'Delete', 'size' => null])

@php
    $id = $attributes->get('id', 'confirm-delete-' . substr(md5($action), 0, 8));
@endphp

<x-ui.button variant="danger" :size="$size" data-bs-toggle="modal" data-bs-target="#{{ $id }}"
    {{ $attributes->except('id') }}>{{ $label }}</x-ui.button>

<x-ui.modal :id="$id" :title="$title">
    {{ $slot }}
    <x-slot:footer>
        <x-ui.button variant="secondary" outline data-bs-dismiss="modal">Keep it</x-ui.button>
        <form method="POST" action="{{ $action }}" class="m-0">
            @csrf
            @method('DELETE')
            <x-ui.button variant="danger" type="submit">{{ $label }}</x-ui.button>
        </form>
    </x-slot>
</x-ui.modal>
`,
  },
];
