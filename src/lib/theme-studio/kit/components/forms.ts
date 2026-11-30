import { fieldHtml, type KitComponent } from "./types";

const ERROR_PROP: [string, string, string] = ["error", "none", "Show this error yourself. Normally the message comes from Laravel validation by itself."];
const HELP_PROP: [string, string, string] = ["help", "none", "Small grey hint under the field."];

/** Shared top of every field component: works out the id and the error message. */
const FIELD_PHP = `@php
    $id = $attributes->get('id', $name);
    $message = $error ?? $errors->first($name);
@endphp`;

export const FORMS: KitComponent[] = [
  {
    id: "input",
    name: "Text field",
    tag: "x-ui.input",
    category: "forms",
    desc: "A label and a field that work with Laravel validation. It keeps what the user typed after an error and shows the error message under the field, so you don't write old() or @error yourself.",
    htmlDesc: "A label and a field. Add is-invalid to the input and fill in the message to show an error.",
    props: [
      ["name", "required", "The field name. Also used for the id, old() and the error message."],
      ["label", "none", "Text above the field."],
      ["type", "text", "text, email, password, number, date, time, tel, url…"],
      ["value", "none", 'Starting value, for edit forms: :value="$order->email".'],
      ["prefix", "none", "Text inside the field on the left, like RM or https://."],
      ["suffix", "none", "Text inside the field on the right, like kg or .com."],
      HELP_PROP,
      ERROR_PROP,
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.input name="name" label="Name" value="Aisyah Rahman" />`,
        live: `<x-ui.input name="sg_name" label="Name" value="Aisyah Rahman" />`,
        html: fieldHtml({ id: "name", label: "Name", control: '<input type="text" id="name" name="name" value="Aisyah Rahman" class="form-control">' }),
      },
      {
        title: "With a hint",
        blade: `<x-ui.input name="email" label="Email" type="email" help="We send the receipt here." />`,
        live: `<x-ui.input name="sg_email" label="Email" type="email" help="We send the receipt here." />`,
        html: fieldHtml({ id: "email", label: "Email", control: '<input type="email" id="email" name="email" value="" class="form-control">', help: "We send the receipt here." }),
      },
      {
        title: "With an error",
        note: "After a failed validation this happens by itself. Here the error is set by hand to show it.",
        blade: `<x-ui.input name="email" label="Email" type="email" value="aisyah@"
    error="The email field must be a valid email address." />`,
        live: `<x-ui.input name="sg_email_error" label="Email" type="email" value="aisyah@" error="The email field must be a valid email address." />`,
        html: fieldHtml({
          id: "email",
          label: "Email",
          control: '<input type="email" id="email" name="email" value="aisyah@" class="form-control is-invalid">',
          error: "The email field must be a valid email address.",
        }),
      },
      {
        title: "Text before or after",
        blade: `<x-ui.input name="price" label="Price" type="number" prefix="RM" value="128.00" />
<x-ui.input name="weight" label="Weight" type="number" suffix="kg" />`,
        live: `<x-ui.input name="sg_price" label="Price" type="number" prefix="RM" value="128.00" />
<x-ui.input name="sg_weight" label="Weight" type="number" suffix="kg" />`,
        html: [
          fieldHtml({ id: "price", label: "Price", prefix: "RM", control: '<input type="number" id="price" name="price" value="128.00" class="form-control">' }),
          fieldHtml({ id: "weight", label: "Weight", suffix: "kg", control: '<input type="number" id="weight" name="weight" value="" class="form-control">' }),
        ].join("\n"),
      },
      {
        title: "Date, time and password",
        blade: `<x-ui.input name="delivery_date" label="Delivery date" type="date" />
<x-ui.input name="password" label="Password" type="password" />`,
        live: `<x-ui.input name="sg_date" label="Delivery date" type="date" />
<x-ui.input name="sg_password" label="Password" type="password" />`,
        html: [
          fieldHtml({ id: "delivery_date", label: "Delivery date", control: '<input type="date" id="delivery_date" name="delivery_date" value="" class="form-control">' }),
          fieldHtml({ id: "password", label: "Password", control: '<input type="password" id="password" name="password" value="" class="form-control">' }),
        ].join("\n"),
      },
    ],
    usage: `<form method="POST" action="{{ route('orders.store') }}">
    @csrf
    <x-ui.input name="name" label="Name" :value="$order->name" />
    <x-ui.input name="email" label="Email" type="email" />
    <x-ui.button type="submit">Save order</x-ui.button>
</form>`,
    source: `{{-- Text field with label and validation. See /styleguide for examples. --}}
@props([
    'name',
    'label' => null,
    'type' => 'text',
    'value' => null,
    'prefix' => null,
    'suffix' => null,
    'help' => null,
    'error' => null,
])

${FIELD_PHP}

<div class="mb-3">
    @if ($label)
        <label for="{{ $id }}" class="form-label">{{ $label }}</label>
    @endif

    @if ($prefix || $suffix)
        <div class="input-group has-validation">
    @endif
    @if ($prefix)
        <span class="input-group-text">{{ $prefix }}</span>
    @endif

    <input type="{{ $type }}" id="{{ $id }}" name="{{ $name }}"
        value="{{ $type === 'password' ? '' : old($name, $value) }}"
        {{ $attributes->except('id')->class(['form-control', 'is-invalid' => $message]) }}>

    @if ($suffix)
        <span class="input-group-text">{{ $suffix }}</span>
    @endif
    @if ($message)
        <div class="invalid-feedback">{{ $message }}</div>
    @endif
    @if ($prefix || $suffix)
        </div>
    @endif

    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
</div>
`,
  },
  {
    id: "textarea",
    name: "Text area",
    tag: "x-ui.textarea",
    category: "forms",
    desc: "A field for longer text, like notes or an address. Works with validation like the text field.",
    htmlDesc: "A field for longer text, like notes or an address.",
    props: [
      ["name", "required", "The field name."],
      ["label", "none", "Text above the field."],
      ["value", "none", "Starting text, for edit forms."],
      ["rows", "4", "How many lines tall it is."],
      HELP_PROP,
      ERROR_PROP,
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.textarea name="notes" label="Notes" rows="3" help="Only your team sees this." />`,
        live: `<x-ui.textarea name="sg_notes" label="Notes" rows="3" help="Only your team sees this." />`,
        html: fieldHtml({ id: "notes", label: "Notes", control: '<textarea id="notes" name="notes" rows="3" class="form-control"></textarea>', help: "Only your team sees this." }),
      },
    ],
    source: `{{-- Text area with label and validation. See /styleguide for examples. --}}
@props(['name', 'label' => null, 'value' => null, 'rows' => 4, 'help' => null, 'error' => null])

${FIELD_PHP}

<div class="mb-3">
    @if ($label)
        <label for="{{ $id }}" class="form-label">{{ $label }}</label>
    @endif
    <textarea id="{{ $id }}" name="{{ $name }}" rows="{{ $rows }}"
        {{ $attributes->except('id')->class(['form-control', 'is-invalid' => $message]) }}>{{ old($name, $value) }}</textarea>
    @if ($message)
        <div class="invalid-feedback">{{ $message }}</div>
    @endif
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
    category: "forms",
    desc: "A dropdown list with a label. Pass the choices as an array. It remembers the choice after a validation error.",
    htmlDesc: "A dropdown list with a label.",
    props: [
      ["name", "required", "The field name."],
      ["label", "none", "Text above the dropdown."],
      ["options", "[]", "Choices as value => text, for example ['paid' => 'Paid']."],
      ["value", "none", "The choice selected at the start."],
      ["placeholder", "none", 'An empty first choice, like "Choose a status".'],
      HELP_PROP,
      ERROR_PROP,
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.select name="status" label="Status" value="paid" placeholder="Choose a status"
    :options="['pending' => 'Pending', 'paid' => 'Paid', 'shipped' => 'Shipped']" />`,
        live: `<x-ui.select name="sg_status" label="Status" value="paid" placeholder="Choose a status" :options="['pending' => 'Pending', 'paid' => 'Paid', 'shipped' => 'Shipped']" />`,
        html: fieldHtml({
          id: "status",
          label: "Status",
          control: `<select id="status" name="status" class="form-select">
    <option value="">Choose a status</option>
    <option value="pending">Pending</option>
    <option value="paid" selected>Paid</option>
    <option value="shipped">Shipped</option>
  </select>`,
        }),
      },
    ],
    usage: `{{-- Choices from the database --}}
<x-ui.select name="customer_id" label="Customer" placeholder="Choose a customer"
    :options="$customers->pluck('name', 'id')" :value="$order->customer_id" />`,
    source: `{{-- Dropdown with label and validation. See /styleguide for examples. --}}
@props(['name', 'label' => null, 'options' => [], 'value' => null, 'placeholder' => null, 'help' => null, 'error' => null])

${FIELD_PHP}

<div class="mb-3">
    @if ($label)
        <label for="{{ $id }}" class="form-label">{{ $label }}</label>
    @endif
    <select id="{{ $id }}" name="{{ $name }}"
        {{ $attributes->except('id')->class(['form-select', 'is-invalid' => $message]) }}>
        @if ($placeholder)
            <option value="">{{ $placeholder }}</option>
        @endif
        @foreach ($options as $key => $text)
            <option value="{{ $key }}" @selected(old($name, $value) == $key)>{{ $text }}</option>
        @endforeach
    </select>
    @if ($message)
        <div class="invalid-feedback">{{ $message }}</div>
    @endif
    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
</div>
`,
  },
  {
    id: "checkbox",
    name: "Checkbox",
    tag: "x-ui.checkbox",
    category: "forms",
    desc: "One yes/no box. When it isn't ticked it still sends 0, so $request->boolean('name') always works.",
    htmlDesc: "One yes/no box.",
    props: [
      ["name", "required", "The field name."],
      ["label", "required", "Text next to the box."],
      ["checked", "false", "Ticked at the start."],
      HELP_PROP,
      ERROR_PROP,
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.checkbox name="send_receipt" label="Email the receipt to the customer" checked />
<x-ui.checkbox name="gift" label="This is a gift" help="We leave the price off the packing slip." />`,
        live: `<x-ui.checkbox name="sg_send_receipt" label="Email the receipt to the customer" checked />
<x-ui.checkbox name="sg_gift" label="This is a gift" help="We leave the price off the packing slip." />`,
        html: `<div class="mb-3">
  <div class="form-check">
    <input type="checkbox" id="send_receipt" name="send_receipt" value="1" class="form-check-input" checked>
    <label for="send_receipt" class="form-check-label">Email the receipt to the customer</label>
  </div>
</div>
<div class="mb-3">
  <div class="form-check">
    <input type="checkbox" id="gift" name="gift" value="1" class="form-check-input">
    <label for="gift" class="form-check-label">This is a gift</label>
  </div>
  <div class="form-text">We leave the price off the packing slip.</div>
</div>`,
      },
    ],
    source: `{{-- Checkbox. Sends 0 when not ticked. See /styleguide for examples. --}}
@props(['name', 'label', 'checked' => false, 'help' => null, 'error' => null])

${FIELD_PHP}

<div class="mb-3">
    <div class="form-check">
        <input type="hidden" name="{{ $name }}" value="0">
        <input type="checkbox" id="{{ $id }}" name="{{ $name }}" value="1"
            @checked(session()->hasOldInput() ? old($name) : $checked)
            {{ $attributes->except('id')->class(['form-check-input', 'is-invalid' => $message]) }}>
        <label for="{{ $id }}" class="form-check-label">{{ $label }}</label>
        @if ($message)
            <div class="invalid-feedback">{{ $message }}</div>
        @endif
    </div>
    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
</div>
`,
  },
  {
    id: "switch",
    name: "Switch",
    tag: "x-ui.switch",
    category: "forms",
    desc: "An on/off switch, for settings. Works like the checkbox and sends 0 when it is off.",
    htmlDesc: "An on/off switch, for settings.",
    props: [
      ["name", "required", "The field name."],
      ["label", "required", "Text next to the switch."],
      ["checked", "false", "On at the start."],
      HELP_PROP,
      ERROR_PROP,
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.switch name="notifications" label="Email me about new orders" checked />`,
        live: `<x-ui.switch name="sg_notifications" label="Email me about new orders" checked />`,
        html: `<div class="mb-3">
  <div class="form-check form-switch">
    <input type="checkbox" role="switch" id="notifications" name="notifications" value="1" class="form-check-input" checked>
    <label for="notifications" class="form-check-label">Email me about new orders</label>
  </div>
</div>`,
      },
    ],
    source: `{{-- On/off switch. Sends 0 when off. See /styleguide for examples. --}}
@props(['name', 'label', 'checked' => false, 'help' => null, 'error' => null])

${FIELD_PHP}

<div class="mb-3">
    <div class="form-check form-switch">
        <input type="hidden" name="{{ $name }}" value="0">
        <input type="checkbox" role="switch" id="{{ $id }}" name="{{ $name }}" value="1"
            @checked(session()->hasOldInput() ? old($name) : $checked)
            {{ $attributes->except('id')->class(['form-check-input', 'is-invalid' => $message]) }}>
        <label for="{{ $id }}" class="form-check-label">{{ $label }}</label>
        @if ($message)
            <div class="invalid-feedback">{{ $message }}</div>
        @endif
    </div>
    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
</div>
`,
  },
  {
    id: "radio",
    name: "Radio group",
    tag: "x-ui.radio",
    category: "forms",
    desc: "Pick one of a few choices. Better than a dropdown when there are only 2 to 5 choices, because all of them are visible.",
    htmlDesc: "Pick one of a few choices.",
    props: [
      ["name", "required", "The field name."],
      ["label", "none", "Text above the choices."],
      ["options", "[]", "Choices as value => text."],
      ["value", "none", "The choice selected at the start."],
      ["inline", "false", "Put the choices side by side."],
      HELP_PROP,
      ERROR_PROP,
    ],
    examples: () => [
      {
        title: "Side by side",
        blade: `<x-ui.radio name="delivery" label="Delivery" value="standard" inline
    :options="['standard' => 'Standard', 'express' => 'Express', 'pickup' => 'Pick up']" />`,
        live: `<x-ui.radio name="sg_delivery" label="Delivery" value="standard" inline :options="['standard' => 'Standard', 'express' => 'Express', 'pickup' => 'Pick up']" />`,
        html: `<div class="mb-3" role="radiogroup" aria-labelledby="delivery-label">
  <div id="delivery-label" class="form-label">Delivery</div>
  <div class="form-check form-check-inline">
    <input type="radio" id="delivery_standard" name="delivery" value="standard" class="form-check-input" checked>
    <label for="delivery_standard" class="form-check-label">Standard</label>
  </div>
  <div class="form-check form-check-inline">
    <input type="radio" id="delivery_express" name="delivery" value="express" class="form-check-input">
    <label for="delivery_express" class="form-check-label">Express</label>
  </div>
  <div class="form-check form-check-inline">
    <input type="radio" id="delivery_pickup" name="delivery" value="pickup" class="form-check-input">
    <label for="delivery_pickup" class="form-check-label">Pick up</label>
  </div>
</div>`,
      },
      {
        title: "Stacked, with an error",
        blade: `<x-ui.radio name="payment" label="Payment" error="Choose how the customer pays."
    :options="['card' => 'Card', 'transfer' => 'Bank transfer']" />`,
        live: `<x-ui.radio name="sg_payment" label="Payment" error="Choose how the customer pays." :options="['card' => 'Card', 'transfer' => 'Bank transfer']" />`,
        html: `<div class="mb-3" role="radiogroup" aria-labelledby="payment-label">
  <div id="payment-label" class="form-label">Payment</div>
  <div class="form-check">
    <input type="radio" id="payment_card" name="payment" value="card" class="form-check-input is-invalid">
    <label for="payment_card" class="form-check-label">Card</label>
  </div>
  <div class="form-check">
    <input type="radio" id="payment_transfer" name="payment" value="transfer" class="form-check-input is-invalid">
    <label for="payment_transfer" class="form-check-label">Bank transfer</label>
  </div>
  <div class="invalid-feedback d-block">Choose how the customer pays.</div>
</div>`,
      },
    ],
    source: `{{-- One choice from a few. See /styleguide for examples. --}}
@props(['name', 'label' => null, 'options' => [], 'value' => null, 'inline' => false, 'help' => null, 'error' => null])

${FIELD_PHP}

<div {{ $attributes->except('id')->merge(['class' => 'mb-3']) }} role="radiogroup" @if ($label) aria-labelledby="{{ $id }}-label" @endif>
    @if ($label)
        <div id="{{ $id }}-label" class="form-label">{{ $label }}</div>
    @endif
    @foreach ($options as $key => $text)
        <div @class(['form-check', 'form-check-inline' => $inline])>
            <input type="radio" id="{{ $id }}_{{ $key }}" name="{{ $name }}" value="{{ $key }}"
                @checked(old($name, $value) == $key)
                @class(['form-check-input', 'is-invalid' => $message])>
            <label for="{{ $id }}_{{ $key }}" class="form-check-label">{{ $text }}</label>
        </div>
    @endforeach
    @if ($message)
        <div class="invalid-feedback d-block">{{ $message }}</div>
    @endif
    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
</div>
`,
  },
  {
    id: "file",
    name: "File upload",
    tag: "x-ui.file",
    category: "forms",
    desc: "A file picker with a label. With preview, it shows the chosen image (or the current one on edit forms) before the form is sent. Remember enctype=\"multipart/form-data\" on the form.",
    htmlDesc: "A file picker with a label.",
    props: [
      ["name", "required", "The field name."],
      ["label", "none", "Text above the picker."],
      ["accept", "none", 'Which files can be picked, like "image/*" or ".pdf".'],
      ["preview", "false", "Show the chosen image under the picker."],
      ["current", "none", "Image URL to show before anything is picked, for edit forms."],
      HELP_PROP,
      ERROR_PROP,
    ],
    examples: () => [
      {
        title: "Image with preview",
        blade: `<x-ui.file name="photo" label="Product photo" accept="image/*" preview
    help="JPG or PNG, up to 2 MB." />`,
        live: `<x-ui.file name="sg_photo" label="Product photo" accept="image/*" preview help="JPG or PNG, up to 2 MB." />`,
        html: fieldHtml({ id: "photo", label: "Product photo", control: '<input type="file" id="photo" name="photo" accept="image/*" class="form-control">', help: "JPG or PNG, up to 2 MB." }),
      },
    ],
    usage: `<form method="POST" action="{{ route('products.update', $product) }}" enctype="multipart/form-data">
    @csrf
    @method('PUT')
    <x-ui.file name="photo" label="Photo" accept="image/*" preview :current="$product->photo_url" />
    <x-ui.button type="submit">Save</x-ui.button>
</form>`,
    source: `{{-- File picker, with an optional image preview. See /styleguide for examples. --}}
@props(['name', 'label' => null, 'preview' => false, 'current' => null, 'help' => null, 'error' => null])

${FIELD_PHP}

<div class="mb-3">
    @if ($label)
        <label for="{{ $id }}" class="form-label">{{ $label }}</label>
    @endif
    <input type="file" id="{{ $id }}" name="{{ $name }}"
        @if ($preview)
            onchange="const f = this.files[0], img = document.getElementById({{ \\Illuminate\\Support\\Js::from($id . '-preview') }}); if (f) { img.src = window.URL.createObjectURL(f); img.classList.remove('d-none'); }"
        @endif
        {{ $attributes->except('id')->class(['form-control', 'is-invalid' => $message]) }}>
    @if ($message)
        <div class="invalid-feedback">{{ $message }}</div>
    @endif
    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
    @if ($preview)
        <img id="{{ $id }}-preview" src="{{ $current }}" alt="" width="96" height="96"
            @class(['img-thumbnail object-fit-cover mt-2', 'd-none' => ! $current])>
    @endif
</div>
`,
  },
  {
    id: "range",
    name: "Range slider",
    tag: "x-ui.range",
    category: "forms",
    desc: "A slider for a number between two values. The number shows next to the label as it moves.",
    htmlDesc: "A slider for a number between two values.",
    props: [
      ["name", "required", "The field name."],
      ["label", "none", "Text above the slider."],
      ["min", "0", "Smallest value."],
      ["max", "100", "Largest value."],
      ["step", "1", "How much one move changes it."],
      ["value", "min", "Starting value."],
      HELP_PROP,
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.range name="discount" label="Discount (%)" min="0" max="50" step="5" value="10" />`,
        live: `<x-ui.range name="sg_discount" label="Discount (%)" min="0" max="50" step="5" value="10" />`,
        html: `<div class="mb-3">
  <label for="discount" class="form-label d-flex justify-content-between">Discount (%) <output id="discount-value" for="discount">10</output></label>
  <input type="range" id="discount" name="discount" min="0" max="50" step="5" value="10" class="form-range"
    oninput="document.getElementById('discount-value').value = this.value">
</div>`,
      },
    ],
    source: `{{-- Slider with the value shown. See /styleguide for examples. --}}
@props(['name', 'label' => null, 'min' => 0, 'max' => 100, 'step' => 1, 'value' => null, 'help' => null])

@php
    $id = $attributes->get('id', $name);
    $current = old($name, $value ?? $min);
@endphp

<div class="mb-3">
    @if ($label)
        <label for="{{ $id }}" class="form-label d-flex justify-content-between">
            {{ $label }} <output id="{{ $id }}-value" for="{{ $id }}">{{ $current }}</output>
        </label>
    @endif
    <input type="range" id="{{ $id }}" name="{{ $name }}" min="{{ $min }}" max="{{ $max }}" step="{{ $step }}" value="{{ $current }}"
        @if ($label) oninput="document.getElementById({{ \\Illuminate\\Support\\Js::from($id . '-value') }}).value = this.value" @endif
        {{ $attributes->except('id')->class(['form-range']) }}>
    @if ($help)
        <div class="form-text">{{ $help }}</div>
    @endif
</div>
`,
  },
  {
    id: "search",
    name: "Search box",
    tag: "x-ui.search",
    category: "forms",
    desc: "A search field and button for list pages. It sends ?q=… to the same page, keeps the search text, and keeps your other filters.",
    htmlDesc: "A search field and button for list pages.",
    props: [
      ["name", "q", "The query name: $request->q in your controller."],
      ["placeholder", "Search", "Grey text inside the empty field."],
      ["action", "this page", "Where to send the search."],
    ],
    examples: () => [
      {
        title: "Basic",
        blade: `<x-ui.search placeholder="Search orders" />`,
        html: `<form method="GET" action="" role="search" class="d-flex gap-2 mb-3">
  <label for="q" class="visually-hidden">Search orders</label>
  <input type="search" id="q" name="q" value="" placeholder="Search orders" class="form-control">
  <button type="submit" class="btn btn-outline-secondary">Search</button>
</form>`,
      },
    ],
    usage: `{{-- In the controller --}}
$orders = Order::query()
    ->when($request->q, fn ($query, $q) => $query->where('customer_name', 'like', "%{$q}%"))
    ->paginate(20);

{{-- In the page --}}
<x-ui.search placeholder="Search orders" />`,
    source: `{{-- Search box that sends ?q= to the same page. See /styleguide for examples. --}}
@props(['name' => 'q', 'placeholder' => 'Search', 'action' => null])

<form method="GET" action="{{ $action ?? url()->current() }}" role="search"
    {{ $attributes->merge(['class' => 'd-flex gap-2 mb-3']) }}>
    {{-- Keep the other filters in the address (except the page number). --}}
    @foreach (request()->except([$name, 'page']) as $key => $val)
        @if (is_scalar($val))
            <input type="hidden" name="{{ $key }}" value="{{ $val }}">
        @endif
    @endforeach
    <label for="{{ $name }}" class="visually-hidden">{{ $placeholder }}</label>
    <input type="search" id="{{ $name }}" name="{{ $name }}" value="{{ request($name) }}"
        placeholder="{{ $placeholder }}" class="form-control">
    <button type="submit" class="btn btn-outline-secondary">Search</button>
</form>
`,
  },
];
