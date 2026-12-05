import { esc, type UiComponent } from "./types";

/**
 * The top of every field file. Works out the error key (items[0][qty] → items.0.qty), the id,
 * the error message from Laravel's validation, and which hint/error texts describe the field.
 */
export const FIELD_PHP = `@php
    $key = rtrim(str_replace(['[]', '[', ']'], ['', '.', ''], $name), '.');
    $id = $attributes->get('id', str_replace('.', '_', $key));
    $message = $error ?? $errors->first($key);
    $describedBy = trim(($help ? $id . '-help ' : '') . ($message ? $id . '-error' : ''));
@endphp`;

/** The help and error lines under a field (Blade). */
export const FIELD_END = `    @if ($help)
        <p id="{{ $id }}-help" class="ui-help">{{ $help }}</p>
    @endif
    @if ($message)
        <p id="{{ $id }}-error" class="ui-error">{{ $message }}</p>
    @endif`;

export const ARIA = `@if ($message) aria-invalid="true" @endif @if ($describedBy) aria-describedby="{{ $describedBy }}" @endif`;

export const HELP: [string, string, string] = ["help", "none", "A small grey hint under the field."];
export const ERROR: [string, string, string] = ["error", "none", "An error to show yourself. Usually it comes from Laravel's validation."];

/** A field in plain HTML: label, control, hint and error, wired together for screen readers. */
export function fieldHtml(o: { id: string; label?: string; control: (aria: string) => string; help?: string; error?: string }): string {
  const described = [o.help && `${o.id}-help`, o.error && `${o.id}-error`].filter(Boolean).join(" ");
  const aria = `${o.error ? ' aria-invalid="true"' : ""}${described ? ` aria-describedby="${described}"` : ""}`;
  return [
    '<div class="ui-field">',
    o.label && `  <label for="${o.id}" class="ui-label">${esc(o.label)}</label>`,
    `  ${o.control(aria)}`,
    o.help && `  <p id="${o.id}-help" class="ui-help">${esc(o.help)}</p>`,
    o.error && `  <p id="${o.id}-error" class="ui-error">${esc(o.error)}</p>`,
    "</div>",
  ]
    .filter(Boolean)
    .join("\n");
}

const input = (type: string, id: string, value = "", extra = "") => (aria: string) => `<input type="${type}" id="${id}" name="${id}" value="${esc(value)}" class="ui-input${extra}"${aria}>`;
export const stack = (...parts: string[]) => `<div class="d-grid gap-3" style="max-width: 26rem">\n${parts.join("\n")}\n</div>`;
const grouped = (id: string, type: string, value: string, before?: string, after?: string) => (aria: string) =>
  [
    '<div class="ui-input-group">',
    before && `    <span class="ui-input-addon">${before}</span>`,
    `    <input type="${type}" id="${id}" name="${id}" value="${value}" class="ui-input"${aria}>`,
    after && `    <span class="ui-input-addon">${after}</span>`,
    "  </div>",
  ]
    .filter(Boolean)
    .join("\n");

export const INPUT: UiComponent = {
  id: "input",
  name: "Text field",
  group: "forms",
  tag: "x-pt.input",
  lede: "A labelled field that shows Laravel's validation errors and keeps what was typed.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: "A label and a field. The <code>name</code> also sets the id, so clicking the label puts the cursor in the field.",
      column: true,
      blade: `<x-pt.input name="name" label="Name" value="Aisyah Rahman" />`,
      html: stack(fieldHtml({ id: "name", label: "Name", control: input("text", "name", "Aisyah Rahman") })),
    },
    {
      id: "hint",
      title: "With a hint",
      text: "A <code>help</code> line under the field. Screen readers read it with the field.",
      column: true,
      blade: `<x-pt.input name="email" label="Email" type="email" help="We send the receipt here." />`,
      html: stack(fieldHtml({ id: "email", label: "Email", help: "We send the receipt here.", control: input("email", "email", "", "") })),
    },
    {
      id: "error",
      title: "With an error",
      text: "After a failed validation, the error and the old value show by themselves. You don't write <code>old()</code> or <code>@error</code>. Here the error is set by hand to show it.",
      column: true,
      blade: `<x-pt.input name="email" label="Email" type="email" value="aisyah@"\n    error="The email field must be a valid email address." />`,
      html: stack(fieldHtml({ id: "email", label: "Email", error: "The email field must be a valid email address.", control: input("email", "email", "aisyah@", " is-invalid") })),
    },
    {
      id: "addons",
      title: "Text before or after",
      text: "<code>prefix</code> and <code>suffix</code> put a unit or currency beside the value.",
      column: true,
      blade: `<x-pt.input name="price" label="Price" type="number" prefix="RM" value="128.00" />\n<x-pt.input name="weight" label="Weight" type="number" suffix="kg" />`,
      html: stack(
        fieldHtml({ id: "price", label: "Price", control: grouped("price", "number", "128.00", "RM") }),
        fieldHtml({ id: "weight", label: "Weight", control: grouped("weight", "number", "", undefined, "kg") }),
      ),
    },
    {
      id: "types",
      title: "Date, password and size",
      text: 'Any input <code>type</code> works. <code>size="sm"</code> or <code>"lg"</code> changes the height.',
      column: true,
      blade: `<x-pt.input name="delivery_date" label="Delivery date" type="date" />\n<x-pt.input name="password" label="Password" type="password" />\n<x-pt.input name="code" label="Discount code" size="sm" />`,
      html: stack(
        fieldHtml({ id: "delivery_date", label: "Delivery date", control: input("date", "delivery_date") }),
        fieldHtml({ id: "password", label: "Password", control: input("password", "password") }),
        fieldHtml({ id: "code", label: "Discount code", control: input("text", "code", "", " ui-input-sm") }),
      ),
    },
  ],
  options: [
    ["name", "required", "The field name. It also sets the id, <code>old()</code> and the error message. Arrays like <code>items[0][qty]</code> work."],
    ["label", "none", "Text above the field."],
    ["type", "text", "<code>text</code>, <code>email</code>, <code>password</code>, <code>number</code>, <code>date</code>, <code>tel</code>, <code>url</code> and the rest."],
    ["value", "none", 'The starting value, for edit forms: <code>:value="$order->email"</code>.'],
    ["prefix", "none", "Text on the left, like <code>RM</code> or <code>https://</code>."],
    ["suffix", "none", "Text on the right, like <code>kg</code> or <code>.com</code>."],
    ["size", "normal", "<code>sm</code> or <code>lg</code>."],
    HELP,
    ERROR,
  ],
  a11y: [
    "<b>Label.</b> It's linked to the field, so clicking it focuses the field and screen readers read it.",
    "<b>Hint and error.</b> Both are linked with <code>aria-describedby</code>, and a field with an error gets <code>aria-invalid</code>.",
    "<b>Passwords.</b> A password field never fills itself back in after an error.",
  ],
  source: `{{-- Text field with label and validation: <x-pt.input name="email" label="Email" />. Docs: /components/input --}}
@props([
    'name',
    'label' => null,
    'type' => 'text',
    'value' => null,
    'prefix' => null,
    'suffix' => null,
    'size' => null,
    'help' => null,
    'error' => null,
])

${FIELD_PHP}

<div class="ui-field">
    @if ($label)
        <label for="{{ $id }}" class="ui-label">{{ $label }}</label>
    @endif
    @if ($prefix || $suffix)
        <div class="ui-input-group">
    @endif
    @if ($prefix)
        <span class="ui-input-addon">{{ $prefix }}</span>
    @endif
    <input type="{{ $type }}" id="{{ $id }}" name="{{ $name }}"
        value="{{ $type === 'password' ? '' : old($key, $value) }}"
        ${ARIA}
        {{ $attributes->except('id')->class(['ui-input', 'ui-input-' . $size => $size, 'is-invalid' => $message]) }}>
    @if ($suffix)
        <span class="ui-input-addon">{{ $suffix }}</span>
    @endif
    @if ($prefix || $suffix)
        </div>
    @endif
${FIELD_END}
</div>
`,
  usage: `<form method="POST" action="{{ route('orders.store') }}" class="d-grid gap-3">
    @csrf
    <x-pt.input name="name" label="Name" :value="$order->name" />
    <x-pt.input name="email" label="Email" type="email" help="We send the receipt here." />
    <x-pt.button type="submit">Save order</x-pt.button>
</form>`,
};

export const TEXTAREA: UiComponent = {
  id: "textarea",
  name: "Text area",
  group: "forms",
  tag: "x-pt.textarea",
  lede: "A field for longer text, like notes or an address.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: "<code>rows</code> sets the starting height. People can drag it taller.",
      column: true,
      blade: `<x-pt.textarea name="notes" label="Notes" rows="3" help="Only your team sees this." />`,
      html: stack(
        fieldHtml({ id: "notes", label: "Notes", help: "Only your team sees this.", control: (aria) => `<textarea id="notes" name="notes" rows="3" class="ui-input"${aria}></textarea>` }),
      ),
    },
    {
      id: "error",
      title: "With an error",
      text: "Errors from validation show by themselves.",
      column: true,
      blade: `<x-pt.textarea name="address" label="Delivery address" error="Please add the postcode." />`,
      html: stack(
        fieldHtml({
          id: "address",
          label: "Delivery address",
          error: "Please add the postcode.",
          control: (aria) => `<textarea id="address" name="address" rows="3" class="ui-input is-invalid"${aria}>12 Jalan Bunga, Kuala Lumpur</textarea>`,
        }),
      ),
    },
  ],
  options: [["name", "required", "The field name, for <code>old()</code> and errors."], ["label", "none", "Text above the field."], ["value", "none", "The starting text."], ["rows", "3", "The starting height, in lines."], HELP, ERROR],
  a11y: ["<b>Label, hint and error.</b> They're linked to the field, as on the text field."],
  source: `{{-- Text area: <x-pt.textarea name="notes" label="Notes" />. Docs: /components/textarea --}}
@props(['name', 'label' => null, 'value' => null, 'rows' => 3, 'help' => null, 'error' => null])

${FIELD_PHP}

<div class="ui-field">
    @if ($label)
        <label for="{{ $id }}" class="ui-label">{{ $label }}</label>
    @endif
    <textarea id="{{ $id }}" name="{{ $name }}" rows="{{ $rows }}"
        ${ARIA}
        {{ $attributes->except('id')->class(['ui-input', 'is-invalid' => $message]) }}>{{ old($key, $value) }}</textarea>
${FIELD_END}
</div>
`,
};

export const SELECT: UiComponent = {
  id: "select",
  name: "Dropdown",
  group: "forms",
  tag: "x-pt.select",
  lede: "The browser's own dropdown, in your theme, for picking one option.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: "Give the options as <code>value => text</code>. <code>placeholder</code> adds an empty first choice.",
      column: true,
      blade: `<x-pt.select name="status" label="Status" placeholder="Choose a status"\n    :options="['pending' => 'Pending', 'paid' => 'Paid', 'shipped' => 'Shipped']" value="paid" />`,
      html: stack(
        fieldHtml({
          id: "status",
          label: "Status",
          control: (aria) => `<select id="status" name="status" class="ui-input"${aria}>\n    <option value="">Choose a status</option>\n    <option value="pending">Pending</option>\n    <option value="paid" selected>Paid</option>\n    <option value="shipped">Shipped</option>\n  </select>`,
        }),
      ),
    },
    {
      id: "error",
      title: "With an error",
      text: "Errors from validation show by themselves.",
      column: true,
      blade: `<x-pt.select name="courier" label="Courier" placeholder="Choose a courier"\n    :options="['poslaju' => 'Pos Laju', 'jnt' => 'J&T']" error="Choose how to send it." />`,
      html: stack(
        fieldHtml({
          id: "courier",
          label: "Courier",
          error: "Choose how to send it.",
          control: (aria) => `<select id="courier" name="courier" class="ui-input is-invalid"${aria}>\n    <option value="">Choose a courier</option>\n    <option value="poslaju">Pos Laju</option>\n    <option value="jnt">J&amp;T</option>\n  </select>`,
        }),
      ),
    },
  ],
  options: [
    ["name", "required", "The field name."],
    ["label", "none", "Text above the field."],
    ["options", "[]", "The choices, as <code>value => text</code>."],
    ["value", "none", "The chosen value to start with."],
    ["placeholder", "none", "An empty first choice, like Choose a status."],
    HELP,
    ERROR,
  ],
  a11y: ["<b>Native.</b> It's a real <code>&lt;select&gt;</code>, so it works with the keyboard and the phone's own picker."],
  source: `{{-- Dropdown: <x-pt.select name="status" :options="$statuses" />. Docs: /components/select --}}
@props(['name', 'label' => null, 'options' => [], 'value' => null, 'placeholder' => null, 'help' => null, 'error' => null])

${FIELD_PHP}

@php $chosen = (string) old($key, $value); @endphp

<div class="ui-field">
    @if ($label)
        <label for="{{ $id }}" class="ui-label">{{ $label }}</label>
    @endif
    <select id="{{ $id }}" name="{{ $name }}"
        ${ARIA}
        {{ $attributes->except('id')->class(['ui-input', 'is-invalid' => $message]) }}>
        @if ($placeholder)
            <option value="">{{ $placeholder }}</option>
        @endif
        @foreach ($options as $optionValue => $text)
            <option value="{{ $optionValue }}" @selected((string) $optionValue === $chosen)>{{ $text }}</option>
        @endforeach
        {{ $slot }}
    </select>
${FIELD_END}
</div>
`,
};

/** Checked state that survives a failed validation: after a redirect, old input decides. */
const CHECKED_PHP = `@php
    $key = rtrim(str_replace(['[]', '[', ']'], ['', '.', ''], $name), '.');
    $id = $attributes->get('id', str_replace('.', '_', $key));
    $message = $error ?? $errors->first($key);
    $isChecked = old() ? (bool) old($key) : $checked;
@endphp`;

export const CHECKBOX: UiComponent = {
  id: "checkbox",
  name: "Checkbox",
  group: "forms",
  tag: "x-pt.checkbox",
  lede: "A yes-or-no choice with its label.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: "Click the box or the text. After a validation error it stays the way it was left.",
      blade: `<x-pt.checkbox name="gift_wrap" label="Gift wrap this order" checked />\n<x-pt.checkbox name="newsletter" label="Send me offers" />`,
      html: `<div class="d-grid gap-2">\n  <label class="ui-check"><input type="checkbox" name="gift_wrap" value="1" checked> Gift wrap this order</label>\n  <label class="ui-check"><input type="checkbox" name="newsletter" value="1"> Send me offers</label>\n</div>`,
    },
    {
      id: "error",
      title: "With an error",
      text: "For things people must agree to, with the error under it.",
      blade: `<x-pt.checkbox name="terms" label="I agree to the terms" error="Please agree to the terms to continue." />`,
      html: `<div class="d-grid gap-1">\n  <label class="ui-check"><input type="checkbox" name="terms" value="1" class="is-invalid" aria-invalid="true" aria-describedby="terms-error"> I agree to the terms</label>\n  <p id="terms-error" class="ui-error">Please agree to the terms to continue.</p>\n</div>`,
    },
  ],
  options: [["name", "required", "The field name."], ["label", "required", "The text next to the box."], ["value", "1", "What's sent when it's ticked."], ["checked", "false", "Ticked to start with."], ERROR],
  a11y: ["<b>Label.</b> The text is part of the label, so clicking it ticks the box. Space ticks it from the keyboard."],
  source: `{{-- Checkbox: <x-pt.checkbox name="newsletter" label="Send me offers" />. Docs: /components/checkbox --}}
@props(['name', 'label', 'value' => 1, 'checked' => false, 'error' => null])

${CHECKED_PHP}

<div class="ui-stack-xs">
    <label class="ui-check">
        <input type="checkbox" id="{{ $id }}" name="{{ $name }}" value="{{ $value }}" @checked($isChecked)
            @if ($message) aria-invalid="true" aria-describedby="{{ $id }}-error" @endif
            {{ $attributes->except('id')->class(['is-invalid' => $message]) }}>
        {{ $label }}
    </label>
    @if ($message)
        <p id="{{ $id }}-error" class="ui-error">{{ $message }}</p>
    @endif
</div>
`,
};

export const SWITCH: UiComponent = {
  id: "switch",
  name: "Switch",
  group: "forms",
  tag: "x-pt.switch",
  lede: "An on-off switch for settings that apply straight away.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: "Use a switch for settings, like email notifications. Use a checkbox for choices in a form.",
      blade: `<x-pt.switch name="email_receipts" label="Email receipts" checked />\n<x-pt.switch name="sms_updates" label="SMS updates" />`,
      html: `<div class="d-grid gap-2">\n  <label class="ui-switch"><input type="checkbox" role="switch" name="email_receipts" value="1" checked> Email receipts</label>\n  <label class="ui-switch"><input type="checkbox" role="switch" name="sms_updates" value="1"> SMS updates</label>\n</div>`,
    },
  ],
  options: [["name", "required", "The field name."], ["label", "required", "The text next to the switch."], ["value", "1", "What's sent when it's on."], ["checked", "false", "On to start with."]],
  a11y: ['<b>On and off.</b> It\'s a checkbox with <code>role="switch"</code>, so screen readers say "on" and "off".'],
  source: `{{-- Switch: <x-pt.switch name="email_receipts" label="Email receipts" />. Docs: /components/switch --}}
@props(['name', 'label', 'value' => 1, 'checked' => false, 'error' => null])

${CHECKED_PHP}

<label class="ui-switch">
    <input type="checkbox" role="switch" id="{{ $id }}" name="{{ $name }}" value="{{ $value }}" @checked($isChecked) {{ $attributes->except('id') }}>
    {{ $label }}
</label>
`,
};

export const RADIO: UiComponent = {
  id: "radio",
  name: "Radio group",
  group: "forms",
  tag: "x-pt.radio",
  lede: "Pick one of a few options, all in view at once.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: "The <code>label</code> names the whole group. For more than five options, use a dropdown.",
      blade: `<x-pt.radio name="delivery" label="Delivery"\n    :options="['standard' => 'Standard, 3 to 5 days', 'express' => 'Express, next day']" value="standard" />`,
      html: `<fieldset class="ui-field">\n  <legend class="ui-label">Delivery</legend>\n  <label class="ui-check"><input type="radio" name="delivery" value="standard" checked> Standard, 3 to 5 days</label>\n  <label class="ui-check"><input type="radio" name="delivery" value="express"> Express, next day</label>\n</fieldset>`,
    },
    {
      id: "inline",
      title: "In a row",
      text: "<code>inline</code> puts short options side by side.",
      blade: `<x-pt.radio name="size" label="Size" inline :options="['s' => 'S', 'm' => 'M', 'l' => 'L', 'xl' => 'XL']" value="m" />`,
      html: `<fieldset class="ui-field">\n  <legend class="ui-label">Size</legend>\n  <div class="d-flex flex-wrap gap-3">\n    <label class="ui-check"><input type="radio" name="size" value="s"> S</label>\n    <label class="ui-check"><input type="radio" name="size" value="m" checked> M</label>\n    <label class="ui-check"><input type="radio" name="size" value="l"> L</label>\n    <label class="ui-check"><input type="radio" name="size" value="xl"> XL</label>\n  </div>\n</fieldset>`,
    },
  ],
  options: [
    ["name", "required", "The field name."],
    ["label", "none", "Names the whole group."],
    ["options", "[]", "The choices, as <code>value => text</code>."],
    ["value", "none", "The chosen value to start with."],
    ["inline", "false", "Puts the options side by side."],
    HELP,
    ERROR,
  ],
  a11y: ["<b>Group.</b> The options sit in a <code>&lt;fieldset&gt;</code>, with the label as its <code>&lt;legend&gt;</code>. Arrow keys move between them."],
  source: `{{-- Radio group: <x-pt.radio name="delivery" :options="$options" />. Docs: /components/radio --}}
@props(['name', 'label' => null, 'options' => [], 'value' => null, 'inline' => false, 'help' => null, 'error' => null])

@php
    $key = rtrim(str_replace(['[]', '[', ']'], ['', '.', ''], $name), '.');
    $id = $attributes->get('id', str_replace('.', '_', $key));
    $message = $error ?? $errors->first($key);
    $chosen = (string) old($key, $value);
@endphp

<fieldset {{ $attributes->except('id')->class(['ui-field']) }} @if ($message) aria-describedby="{{ $id }}-error" @endif>
    @if ($label)
        <legend class="ui-label">{{ $label }}</legend>
    @endif
    <div @class(['ui-row-lg' => $inline, 'ui-stack' => ! $inline])>
        @foreach ($options as $optionValue => $text)
            <label class="ui-check">
                <input type="radio" name="{{ $name }}" value="{{ $optionValue }}" @checked((string) $optionValue === $chosen) @class(['is-invalid' => $message])>
                {{ $text }}
            </label>
        @endforeach
    </div>
    @if ($help)
        <p class="ui-help">{{ $help }}</p>
    @endif
    @if ($message)
        <p id="{{ $id }}-error" class="ui-error">{{ $message }}</p>
    @endif
</fieldset>
`,
};
