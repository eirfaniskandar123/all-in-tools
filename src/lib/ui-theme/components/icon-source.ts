/**
 * resources/views/components/pt/icon.blade.php. Kept on its own so the Icons page can show it
 * without loading the whole component library.
 *
 * The size goes in a style, not in width/height: ui.css gives .ui-icon a size (1.25em), and CSS
 * always wins over the width and height attributes.
 */
export const ICON_COMPONENT_SOURCE = `{{-- Icon: <x-pt.icon name="check" />. Save each icon you use as resources/views/icons/{name}.blade.php
     (copy it from the Icons page, /icons). Docs: /components/icon --}}
@props(['name', 'size' => null, 'stroke' => 2, 'label' => null])
@php($px = is_numeric($size) ? $size . 'px' : $size)

<svg {{ $attributes->merge(array_filter(['class' => 'ui-icon', 'style' => $size ? "width: {$px}; height: {$px}" : null])) }}
    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{{ $stroke }}"
    stroke-linecap="round" stroke-linejoin="round"
    @if ($label) role="img" aria-label="{{ $label }}" @else aria-hidden="true" @endif>
    @include('icons.' . $name)
</svg>
`;
