# PurpleTab build plan

**Goal:** turn the Icon Refactor app into **PurpleTab**, a free library of simple image and code-theme tools in the style of iLovePDF. Everything runs in the browser, the site is dark by default with a purple glow, and Google AdSense funds it.

Design mockup: the PurpleTab canvas (home, tool page, result page, Theme Studio, mega menu, theme variations).

## Decisions

| Topic | Decision |
| --- | --- |
| Name | **PurpleTab**. The package, app and repo are renamed from Icon Refactor / all-in-tools. |
| Domain | Not bought yet. The site stays on Vercel until a domain is chosen; AdSense needs the domain before it can approve the site. |
| Codebase | Grow the existing Next.js 15 + TypeScript + Tailwind 4 app. Icon Refactor becomes one tool at `/icon-refactor`. |
| UI | shadcn/ui-style components (Radix underneath) with shadcn colour names. The navbar has a mega menu that opens on hover or keyboard focus; on phones it is a slide-out panel. |
| Theme | Midnight (dark) is always on, with a purple glow. There is no theme switch. The other four presets stay in the CSS for later. |
| Logo | A round table, also used for the favicon and Apple touch icon. |
| Addresses | One page per tool, e.g. `/compress-image`, `/convert-to-webp`, `/theme-studio`. |
| Processing | In the browser only. Batch raster work runs in a Web Worker (OffscreenCanvas). SVG input is drawn on the main thread so it stays sharp. |
| Tool handoff | Results stay in memory, so "Continue with" opens the next tool with the same files. Cleared when the tab closes. |
| Analytics | Vercel Web Analytics (no cookies), disclosed in the Privacy Policy. |
| Theme Studio exports | CSS variables, shadcn/ui, Tailwind v4, Tailwind v3, Bootstrap 5 (SCSS and CSS variables), SCSS, design tokens (JSON), Flutter (Dart), SwiftUI (Swift), Jetpack Compose (Kotlin) and Android XML. |

## Structure

```
src/
  app/
    page.tsx                 home: tool library (search, category tabs, drop zone)
    [tool]/page.tsx          standard tool pages, built from the registry
    icon-refactor/           the 4-step Icon Refactor flow
    theme-studio/            Theme Studio
    image-to-base64/         Base64 / data URI tool
    privacy/ terms/ sitemap.ts robots.ts
  components/
    ui/                      shadcn-style components
    site/                    Navbar + mega menu, mobile menu, Footer, Logo, Glow
    tool/                    ToolShell, Dropzone, FileGrid, ResultView, BeforeAfter, ContinueWith
    icon-refactor/           Icon Refactor screens (moved from components/steps etc.)
  tools/
    registry.ts              all 24 tools: slug, name, category, icon, status, accepted files, FAQ
    options/                 one options panel per standard tool
  lib/
    image/                   pipeline (crop, resize, rotate, encode, target size), decode, zip
    workers/image.worker.ts
    store/handoff.ts         files passed between tools
    theme-studio/            palette (OKLCH), exporters, storage
    icon-refactor/           render, encode, export, presets, types (moved from src/lib)
```

Every standard tool is a registry entry plus a small options component. The shared tool page handles upload, options, progress, results, ZIP download and "Continue with".

## Phases

Estimates assume one developer full time.

**Phase 0: Foundation (1–1.5 weeks)**
- Rename to PurpleTab, shadcn-style components, Geist font, theme colours, round-table logo and favicon.
- Navbar with mega menu, mobile menu, footer, home tool library.
- Shared tool page and result page, background worker, file handoff.
- Move Icon Refactor to `/icon-refactor` and restyle it to the dark theme.
- Unit tests (Vitest), browser tests (Playwright) and GitHub Actions checks.

**Phase 1: Launch with 12 live tools (2 weeks)**
Compress, Resize, Crop, Convert to JPG, Convert to PNG, Convert to WebP, SVG to PNG, Rotate & flip, Remove metadata, Image to Base64, Theme Studio, and Icon Refactor.

**Phase 2: done (30 November 2026)**
Pixel Profile Maker, HEIC to JPG (and HEIC in every image tool), Image to PDF, Add watermark, Blur & pixelate, Remove background (by colour, no AI), Social media sizes and Color palette. Also: About and Contact pages, share images, how-to/About/FAQ on every tool, offline install (PWA) and recently used tools.

**Still planned**
Adjust quality, Add border, SVG optimizer, Collage, Upscale (AI), an optional AI "Photo mode" for Remove background, WebP/AVIF WASM encoders for Safari, more languages (for example Bahasa Melayu), and for Pixel Profile Maker: photo to pixel art, an avatar builder, 64 × 64, SVG and GIF export.

## Team split (after Phase 0)

- **A, platform:** tool page, worker, handoff, performance.
- **B, image tools:** one pull request per tool.
- **C, Theme Studio** and the other code tools.
- **D, content and launch:** tool page text and FAQs, search metadata, legal pages, AdSense.

## Definition of done (each tool)

Works on a phone and with the keyboard only, handles many files, has its own page title, description and FAQ, and passes the tests.

## Launch checklist

1. Buy a domain, then check the name for trademark conflicts first.
2. Vercel: done. The project is `purple-tab` at https://purple-tab.vercel.app (the old `icon-refactor` project was removed). Add the custom domain when bought.
3. Search: sitemap, robots.txt, share images, structured data per tool.
4. AdSense: add the site with the domain, enable the EU/UK consent message, add ad unit IDs after approval.
5. Legal: Privacy and Terms updated for PurpleTab, analytics and Theme Studio (done in Phase 0).

## Risks

- Safari can't encode WebP from canvas: PurpleTab falls back to PNG and says so; a WASM encoder is Phase 3.
- Large batches can run out of memory: files are processed one at a time, with limits of 50 files and 50 MB per file.
- Licences: check each library first. Background-removal libraries are often AGPL, which doesn't fit the MIT licence.
