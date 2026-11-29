# Adding a tool

## A standard image tool (most tools)

Image tools share one page (upload → settings → result), so a new one is two small changes.

1. **Registry** (`src/tools/registry.ts`): add or update the entry. Planned tools are already listed with `status: "soon"` and stay hidden; set `status: "live"`, `kind: "image"`, `accept`, `title`, `description`, `howTo`, `faq` and `next`.
2. **Recipe and settings** (`src/tools/image-tools.tsx`): add an `ImageToolConfig` and register it in `IMAGE_TOOLS` under the same slug:

```tsx
const flipOnly: ImageToolConfig<{ horizontal: boolean }> = {
  defaults: { horizontal: true },
  action: "Flip",                    // button reads "Flip 3 images"
  suffix: "-flipped",                // added to output file names
  job: (o) => ({ format: "same", quality: 0.95, flipH: o.horizontal, flipV: !o.horizontal }),
  Options: ({ value, onChange }) => (
    <Section title="Direction">
      {/* use Segmented, Slider, Switch, Input from components/ui */}
    </Section>
  ),
};
```

The page, route (`/your-slug`), menus, sitemap, FAQ and "Continue with" all pick it up automatically.

If the tool needs a processing step the pipeline doesn't have (watermark, border, blur), add a field to `ImageJob` in `src/lib/image/types.ts` and a step in `runJob` in `src/lib/image/pipeline.ts`. That code runs both in the worker and on the main thread, so use only canvas APIs (no DOM).

## A tool with its own screen

Set `kind: "custom"` in the registry, add `src/app/<slug>/page.tsx` with `export const metadata = toolMetadata("<slug>")`, and wrap the screen in `<ToolPage slug="...">` so it gets the breadcrumb, heading, how-to, About, FAQ, related tools and a share image. For a tool that works on one image, use `useSingleImage`, `ImageIntake`, `FileBar` and `ContinueWith` from `src/components/tool/SingleImage.tsx` (Remove background and Color palette are examples). Set `accept` in the registry so the home drop zone can offer the tool.

## Checklist (definition of done)

- Works on a phone and with the keyboard only
- Uses the shared motion classes and tokens (see [MOTION.md](MOTION.md)) and works with reduced motion
- Handles many files (image tools)
- Page title, description, how-to (2+ steps), About text (2 paragraphs, `details`) and FAQ in the registry. A unit test checks this
- A Playwright test of the main flow in `e2e/tools.spec.ts` or `e2e/new-tools.spec.ts`, and unit tests for any new maths
- New libraries: check the licence (MIT, Apache-2.0, BSD, ISC are fine; LGPL only as a separately loaded file, like heic-to; avoid GPL/AGPL) and add them to `THIRD_PARTY_NOTICES.md`
