import { UI_SCRIPT } from "../ui-script-text";
import { ARIA, ERROR, FIELD_END, FIELD_PHP, HELP, fieldHtml, stack } from "./forms";
import type { UiComponent } from "./types";

/** The script once per page: Blade adds it by itself (both files may be on a page; it only runs once). */
const ONCE = `@once\n${UI_SCRIPT}\n@endonce`;

const opt = (value: string, text: string, extra = "", selected = false) => `    <option value="${value}"${extra}${selected ? " selected" : ""}>${text}</option>`;

export const SELECT_MENU: UiComponent = {
  id: "select-menu",
  name: "Select menu",
  group: "forms",
  tag: "x-pt.select-menu",
  since: 2,
  script: true,
  lede: "A dropdown in your theme's look, with search, colour dots, groups and notes. It's a normal <select> underneath: the form sends the same value, old() and validation work as before, and without the script it's a plain dropdown that still works.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: 'Colour dots with <code>data-dot</code>: a theme colour like <code>success</code> (your own colours too) or a hex code. Arrow keys, Enter, Esc and typing a letter work as in a normal dropdown.',
      column: true,
      minHeight: 290,
      blade: `<x-pt.select-menu name="status" label="Status" value="pending" :options="[\n    'paid' => ['text' => 'Paid', 'dot' => 'success'],\n    'pending' => ['text' => 'Pending', 'dot' => 'warning'],\n    'refunded' => ['text' => 'Refunded', 'dot' => 'secondary'],\n    'failed' => ['text' => 'Failed', 'dot' => 'danger'],\n]" />`,
      html: stack(
        fieldHtml({
          id: "status",
          label: "Status",
          control: (aria) =>
            [
              `<select id="status" name="status" class="ui-input" data-ui-select${aria}>`,
              opt("paid", "Paid", ' data-dot="success"'),
              opt("pending", "Pending", ' data-dot="warning"', true),
              opt("refunded", "Refunded", ' data-dot="secondary"'),
              opt("failed", "Failed", ' data-dot="danger"'),
              "  </select>",
            ].join("\n"),
        }),
      ),
    },
    {
      id: "search",
      title: "With search",
      text: "<code>search</code> (HTML: <code>data-search</code>) adds a search box at the top, for long lists. <code>placeholder</code> is shown until something is chosen.",
      column: true,
      minHeight: 340,
      blade: `<x-pt.select-menu name="country" label="Country" placeholder="Choose a country" search\n    :options="['MY' => 'Malaysia', 'SG' => 'Singapore', 'ID' => 'Indonesia', 'TH' => 'Thailand', 'BN' => 'Brunei', 'PH' => 'Philippines', 'VN' => 'Vietnam']" />`,
      html: stack(
        fieldHtml({
          id: "country",
          label: "Country",
          control: (aria) =>
            [
              `<select id="country" name="country" class="ui-input" data-ui-select data-search${aria}>`,
              opt("", "Choose a country"),
              ...[
                ["MY", "Malaysia"],
                ["SG", "Singapore"],
                ["ID", "Indonesia"],
                ["TH", "Thailand"],
                ["BN", "Brunei"],
                ["PH", "Philippines"],
                ["VN", "Vietnam"],
              ].map(([v, t]) => opt(v, t)),
              "  </select>",
            ].join("\n"),
        }),
      ),
    },
    {
      id: "groups",
      title: "Groups and notes",
      text: "An <code>&lt;optgroup&gt;</code> becomes a heading. <code>data-note</code> shows on the right, like a price. In Blade, a group is a label with its own list.",
      column: true,
      minHeight: 300,
      blade: `<x-pt.select-menu name="courier" label="Courier" value="jnt" :options="[\n    'Next day' => [\n        'poslaju' => ['text' => 'Pos Laju', 'note' => 'RM 8.00'],\n        'jnt' => ['text' => 'J&T Express', 'note' => 'RM 6.50'],\n    ],\n    '2 to 4 days' => [\n        'ninjavan' => ['text' => 'Ninja Van', 'note' => 'RM 5.90'],\n        'citylink' => ['text' => 'City-Link', 'note' => 'RM 5.50'],\n    ],\n]" />`,
      html: stack(
        fieldHtml({
          id: "courier",
          label: "Courier",
          control: (aria) =>
            [
              `<select id="courier" name="courier" class="ui-input" data-ui-select${aria}>`,
              '    <optgroup label="Next day">',
              `  ${opt("poslaju", "Pos Laju", ' data-note="RM 8.00"')}`,
              `  ${opt("jnt", "J&amp;T Express", ' data-note="RM 6.50"', true)}`,
              "    </optgroup>",
              '    <optgroup label="2 to 4 days">',
              `  ${opt("ninjavan", "Ninja Van", ' data-note="RM 5.90"')}`,
              `  ${opt("citylink", "City-Link", ' data-note="RM 5.50"')}`,
              "    </optgroup>",
              "  </select>",
            ].join("\n"),
        }),
      ),
    },
    {
      id: "error",
      title: "With an error",
      text: "Errors from validation show under it, like every field, and the old choice comes back.",
      column: true,
      minHeight: 260,
      blade: `<x-pt.select-menu name="plan" label="Plan" placeholder="Choose a plan"\n    :options="['basic' => 'Basic', 'pro' => 'Pro']" error="Choose a plan to continue." />`,
      html: stack(
        fieldHtml({
          id: "plan",
          label: "Plan",
          error: "Choose a plan to continue.",
          control: (aria) => [`<select id="plan" name="plan" class="ui-input is-invalid" data-ui-select${aria}>`, opt("", "Choose a plan"), opt("basic", "Basic"), opt("pro", "Pro"), "  </select>"].join("\n"),
        }),
      ),
    },
  ],
  options: [
    ["name", "required", "The field name."],
    ["label", "none", "Text above the field."],
    ["options", "[]", "value => text, or value => ['text' => …, 'dot' => …, 'note' => …]. A label => [ … ] makes a group."],
    ["value", "none", "The chosen value to start with."],
    ["placeholder", "none", "Shown until something is chosen; also an empty choice."],
    ["search", "false", "A search box at the top of the list."],
    HELP,
    ERROR,
  ],
  a11y: [
    "The button says the field's label and the chosen option; the list is a <code>listbox</code> with <code>aria-activedescendant</code>, so screen readers follow the highlighted option.",
    "Arrow keys, Home, End, Enter and Esc work; typing letters jumps to an option. Esc gives focus back to the field.",
    "The real <code>&lt;select&gt;</code> stays in the page for the form, hidden from screen readers so it isn't read twice.",
  ],
  source: `{{-- Select menu: <x-pt.select-menu name="status" :options="$statuses" />. Docs: /components/select-menu --}}
@props(['name', 'label' => null, 'options' => [], 'value' => null, 'placeholder' => null, 'search' => false, 'help' => null, 'error' => null])

${FIELD_PHP}

@php
    $chosen = (string) old($key, $value);
    // Each option: value => text, or value => ['text' => …, 'dot' => …, 'note' => …]. A label => [ … ] is a group.
    $row = fn ($optionValue, $option) => is_array($option)
        ? [(string) $optionValue, $option['text'] ?? '', $option['dot'] ?? null, $option['note'] ?? null]
        : [(string) $optionValue, $option, null, null];
    $groups = [];
    foreach ($options as $optionKey => $option) {
        $groups[] = is_array($option) && ! array_key_exists('text', $option)
            ? [$optionKey, array_map($row, array_keys($option), $option)]
            : [null, [$row($optionKey, $option)]];
    }
@endphp

<div class="ui-field">
    @if ($label)
        <label for="{{ $id }}" class="ui-label">{{ $label }}</label>
    @endif
    <select id="{{ $id }}" name="{{ $name }}" data-ui-select @if ($search) data-search @endif
        ${ARIA}
        {{ $attributes->except('id')->class(['ui-input', 'is-invalid' => $message]) }}>
        @if ($placeholder)
            <option value="">{{ $placeholder }}</option>
        @endif
        @foreach ($groups as [$groupLabel, $rows])
            @if ($groupLabel !== null)
                <optgroup label="{{ $groupLabel }}">
            @endif
            @foreach ($rows as [$optionValue, $text, $dot, $note])
                <option value="{{ $optionValue }}" @selected($optionValue === $chosen)
                    @if ($dot) data-dot="{{ $dot }}" @endif @if ($note) data-note="{{ $note }}" @endif>{{ $text }}</option>
            @endforeach
            @if ($groupLabel !== null)
                </optgroup>
            @endif
        @endforeach
    </select>
${FIELD_END}
</div>

${ONCE}
`,
};

const colourHtml = (o: { id: string; label: string; value: string; swatches?: string[]; error?: string }) =>
  fieldHtml({
    id: o.id,
    label: o.label,
    error: o.error,
    control: (aria) =>
      [
        '<div class="ui-colour" data-ui-colour>',
        `    <input type="color" class="ui-colour-swatch" value="${/^#[0-9a-f]{6}$/i.test(o.value) ? o.value : "#000000"}" aria-label="Pick ${o.label.toLowerCase()}">`,
        `    <input type="text" id="${o.id}" name="${o.id}" value="${o.value}" class="ui-input${o.error ? " is-invalid" : ""}" maxlength="7" spellcheck="false" autocomplete="off"${aria}>`,
        o.swatches &&
          [
            '    <div class="ui-colour-swatches">',
            ...o.swatches.map((c) => `      <button type="button" class="ui-colour-option" data-colour="${c}" aria-label="${c.startsWith("#") ? c : c[0].toUpperCase() + c.slice(1)}"></button>`),
            "    </div>",
          ].join("\n"),
        "  </div>",
      ]
        .filter(Boolean)
        .join("\n"),
  });

export const COLOUR_FIELD: UiComponent = {
  id: "colour-field",
  name: "Colour field",
  group: "forms",
  tag: "x-pt.colour-field",
  since: 2,
  script: true,
  lede: "Pick a colour with the browser's own picker, type or paste a hex code, or tap one of your theme's colours. The form sends the code, like #0f766e.",
  examples: [
    {
      id: "basic",
      title: "Basic",
      text: "The swatch opens the browser's picker; the box takes a code. A short code like <code>#0f7</code> is filled out to six digits.",
      column: true,
      blade: `<x-pt.colour-field name="brand" label="Brand colour" value="#0f766e" />`,
      html: stack(colourHtml({ id: "brand", label: "Brand colour", value: "#0f766e" })),
    },
    {
      id: "swatches",
      title: "With your theme's colours",
      text: "<code>swatches</code> adds the theme's colours as one-tap choices, read from your ui.css. Or give your own list: colour names (your own ones too) and hex codes.",
      column: true,
      blade: `<x-pt.colour-field name="label_colour" label="Label colour" value="#16a34a" swatches />\n\n<x-pt.colour-field name="tag_colour" label="Tag colour" value="#db2777"\n    :swatches="['primary', 'success', 'danger', '#db2777', '#0f172a']" />`,
      html: stack(
        colourHtml({ id: "label_colour", label: "Label colour", value: "#16a34a", swatches: ["primary", "secondary", "success", "danger", "warning", "info"] }),
        colourHtml({ id: "tag_colour", label: "Tag colour", value: "#db2777", swatches: ["primary", "success", "danger", "#db2777", "#0f172a"] }),
      ),
    },
    {
      id: "error",
      title: "With an error",
      text: "Errors from validation show under it, like every field. A rule like <code>regex:/^#[0-9a-f]{6}$/i</code> checks the code.",
      column: true,
      blade: `<x-pt.colour-field name="accent" label="Accent colour" value="#12" error="Enter a colour code like #db2777." />`,
      html: stack(colourHtml({ id: "accent", label: "Accent colour", value: "#12", error: "Enter a colour code like #db2777." })),
    },
  ],
  options: [
    ["name", "required", "The field name. The form sends the hex code."],
    ["label", "none", "Text above the field."],
    ["value", "#000000", "The colour to start with."],
    ["swatches", "false", "true for the theme's six colours, or a list of colour names and hex codes."],
    HELP,
    ERROR,
  ],
  a11y: [
    "The label belongs to the code box; the swatch is labelled Pick … for screen readers.",
    "Swatches are buttons with the colour's name, and <code>aria-pressed</code> marks the chosen one.",
  ],
  source: `{{-- Colour field: <x-pt.colour-field name="brand" label="Brand colour" />. Docs: /components/colour-field --}}
@props(['name', 'label' => null, 'value' => '#000000', 'swatches' => false, 'help' => null, 'error' => null])

${FIELD_PHP}

@php
    $current = (string) old($key, $value);
    $pick = preg_match('/^#[0-9a-fA-F]{6}$/', $current) ? strtolower($current) : '#000000';
    $list = $swatches === true ? ['primary', 'secondary', 'success', 'danger', 'warning', 'info'] : (is_array($swatches) ? $swatches : []);
@endphp

<div class="ui-field">
    @if ($label)
        <label for="{{ $id }}" class="ui-label">{{ $label }}</label>
    @endif
    <div class="ui-colour" data-ui-colour>
        <input type="color" class="ui-colour-swatch" value="{{ $pick }}" aria-label="Pick {{ $label ? strtolower($label) : 'a colour' }}">
        <input type="text" id="{{ $id }}" name="{{ $name }}" value="{{ $current }}" maxlength="7" spellcheck="false" autocomplete="off"
            ${ARIA}
            {{ $attributes->except('id')->class(['ui-input', 'is-invalid' => $message]) }}>
        @if ($list)
            <div class="ui-colour-swatches">
                @foreach ($list as $swatch)
                    <button type="button" class="ui-colour-option" data-colour="{{ $swatch }}" aria-label="{{ str_starts_with($swatch, '#') ? $swatch : ucfirst(str_replace('-', ' ', $swatch)) }}"></button>
                @endforeach
            </div>
        @endif
    </div>
${FIELD_END}
</div>

${ONCE}
`,
};
