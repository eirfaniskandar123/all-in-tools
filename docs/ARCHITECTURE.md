# PurpleTab architecture

PurpleTab is a statically built Next.js app. There is no server code: every tool runs in the visitor's browser. Icon Refactor has its own engine, described in [icon-refactor/ARCHITECTURE.md](icon-refactor/ARCHITECTURE.md).

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home: drop zone ("What do you want to do?"), searchable tool library with category tabs |
| `/[tool]` | Every standard image tool, generated from the registry at build time (`generateStaticParams`, `dynamicParams = false`) |
| `/icon-refactor`, `/theme-studio`, `/image-to-base64` | Tools with their own screens (`kind: "custom"` in the registry) |
| `/privacy`, `/terms`, `/sitemap.xml`, `/robots.txt` | Legal and search |

`src/app/layout.tsx` adds the navbar, footer, Geist fonts (self-hosted via `next/font`), the AdSense tag and Vercel Web Analytics, and sets `<html class="dark">`.

## The tool registry

`src/tools/registry.ts` lists all 24 tools with their slug, name, category, icon, status (`live` or `soon`), badge, accepted file types, page title and description, how-to steps, FAQ and "Continue with" suggestions. The home library, mega menu, mobile menu, footer, sitemap and tool pages are all built from `TOOLS`, which holds only live tools, so a new tool shows up everywhere at once. Planned tools stay in `PLANNED_TOOLS` and are not shown or routed until their status becomes `live`. Motion rules and classes are described in [MOTION.md](MOTION.md).

## Standard image tools

```
ToolShell (client)
  ├─ Dropzone: drag and drop, browse, paste; checks type, 50 files, 50 MB each
  ├─ Settings: the tool's Options component (src/tools/image-tools.tsx)
  ├─ processFile() for each file, one at a time, with a progress bar
  └─ Result: summary, warnings, before/after, file list, ZIP, "Continue with", ad spot
ToolPage (server): breadcrumb, heading, how-to, FAQ, related tools, JSON-LD for search
```

Each tool turns its settings into one `ImageJob` (`src/lib/image/types.ts`):

| Step | Fields | Used by |
| --- | --- | --- |
| Crop | `crop: { ratio, anchorX, anchorY }` | Crop |
| Resize | `resize: { width, height, percent, keepRatio, allowUpscale }` | Resize, SVG to PNG |
| Rotate / flip | `rotate`, `flipH`, `flipV` | Rotate & flip |
| Encode | `format`, `quality`, `targetKB`, `background`, `pngColors` | all |

### Pipeline (`src/lib/image/pipeline.ts`)

1. `planGeometry` works out the crop rectangle and output size (resize applies after rotation). It is pure maths and unit tested.
2. `scaleRegion` draws the crop at the output size, halving step by step for big reductions so small outputs stay sharp. SVGs are drawn directly at the final size.
3. `orient` rotates, flips and fills the background (JPG always gets one).
4. `encode`:
   - **JPG/WebP:** `toBlob`/`convertToBlob` at the chosen quality. With a target size, a 7-step binary search finds the highest quality that fits.
   - **PNG:** lossless canvas PNG, or UPNG.js palette quantisation (`pngColors`) for compression. Over the target, it steps down 256 → 16 colours.
   - If the browser returns a different type (Safari can't make WebP), the result is marked `fellBack` and the UI says so.

### Where it runs (`src/lib/image/process.ts`)

- Raster files are decoded with `createImageBitmap(file, { imageOrientation: "from-image" })`, which applies phone rotation, and the bitmap is transferred to **`image.worker.ts`**, which runs the same pipeline on `OffscreenCanvas`.
- SVGs, and browsers without `OffscreenCanvas`, use the main thread with a normal canvas. If the worker fails, the file is decoded again and finished on the main thread.
- Compress keeps the original when re-encoding didn't make a same-format file smaller (`keepIfLarger`).

### Handoff (`src/lib/store/handoff.ts`)

"Continue with" and the home drop zone store `File` objects in memory and navigate client-side. The next tool reads them on mount. Nothing is persisted.

### Remove metadata

Before processing, `exifr` reads only privacy-relevant blocks (EXIF, GPS, XMP, IPTC; not PNG/JPEG headers or colour profiles) to show what each photo contains. Re-encoding through canvas writes no metadata, and the EXIF rotation is applied to the pixels first. The browser test checks a JPEG with an EXIF camera make comes out without it.

## Theme Studio

See [THEME_STUDIO.md](THEME_STUDIO.md). The colour maths (`src/lib/theme-studio/palette.ts`) and the 12 exporters (`exporters.ts`) are plain TypeScript with no React, unit tested in Node.

## Styling

`src/app/globals.css` defines shadcn/ui colour variables for five presets (Midnight is used) and maps them to Tailwind with `@theme inline`, so classes like `bg-card`, `text-muted-foreground` and `bg-primary` work. `--glow` drives the purple glow (`.glow-top`, `.glow-ring`, button and card shadows). Components in `src/components/ui` follow shadcn/ui conventions (`cn()`, `cva`, Radix primitives). The mega menu uses Radix NavigationMenu with its viewport positioned against the header, so the panel spans the full width; it opens on hover, focus or click.

## Tests

- **Vitest** (`src/**/*.test.ts`): geometry, palette and contrast, theme import, all 12 exporters, registry rules.
- **Playwright** (`e2e/`): home and search, mega menu (hover and keyboard), phone menu, headers and AdSense tags, legal pages, every live tool's main flow including ZIP downloads, "Continue with", metadata removal, Theme Studio export/import/save, Icon Refactor end to end. No console or CSP errors are allowed.
