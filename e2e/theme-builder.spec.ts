import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { watchErrors } from "./helpers";

const TEMPLATE = join(__dirname, "..", "src", "lib", "theme-studio", "kit", "fixtures", "template.css");

const preview = (page: Page) => page.frameLocator('iframe[title="Theme preview"]');
const step = (page: Page, name: string) => page.getByRole("navigation", { name: "Steps" }).getByRole("button", { name: new RegExp(`${name}$`) }).click();

test("Theme Studio's address moves to Theme Builder for good", async ({ request }) => {
  const res = await request.get("/theme-studio", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()["location"]).toBe("/theme-builder");
});

test("the preview follows the brand colour, and md: sizes switch at tablet width", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-builder");
  await step(page, "Colours");
  await page.getByLabel("Brand colour code").fill("#0f766e");
  const save = preview(page).getByRole("button", { name: "Save order" });
  await expect.poll(() => save.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(15, 118, 110)");

  const newOrder = preview(page).getByRole("button", { name: "New order" });
  await page.getByRole("group", { name: "Preview width" }).getByRole("button", { name: "Phone" }).click();
  await expect.poll(() => newOrder.evaluate((el) => el.getBoundingClientRect().height)).toBe(32);
  await page.getByRole("group", { name: "Preview width" }).getByRole("button", { name: "Tablet" }).click();
  await expect.poll(() => newOrder.evaluate((el) => el.getBoundingClientRect().height)).toBe(46);
  expect(errors).toEqual([]);
});

test("States shows every state at once, including the focus ring", async ({ page }) => {
  await page.goto("/theme-builder");
  await step(page, "States");
  await expect(page.getByRole("group", { name: "Preview" }).getByRole("button", { name: "All states" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("group", { name: "Ring width" }).getByRole("button", { name: "4px" }).click();
  const focused = preview(page).locator("button.is-focus").first();
  await expect.poll(() => focused.evaluate((el) => getComputedStyle(el).boxShadow)).toContain("0px 0px 0px 6px");
});

test("the downloaded ui.css has the settings and custom screen sizes", async ({ page }) => {
  await page.goto("/theme-builder");
  await page.getByLabel("Theme name").fill("Teal shop");
  await step(page, "Colours");
  await page.getByLabel("Brand colour code").fill("#0f766e");
  await step(page, "Shape");
  await page.getByText("Screen sizes for sm: md: lg:").click();
  await page.getByRole("group", { name: "Screen sizes" }).getByRole("button", { name: "Custom" }).click();
  await page.getByLabel("md width in pixels").fill("700");
  await step(page, "Get file");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download ui.css" }).click()]);
  expect(download.suggestedFilename()).toBe("ui.css");
  const css = readFileSync((await download.path())!, "utf8");
  expect(css).toContain('"name":"Teal shop"');
  expect(css).toContain('"primary":"#0f766e"');
  expect(css).toContain("--ui-primary: #0f766e;");
  expect(css).toContain("@media (min-width: 700px)");
});

test("Bootstrap only: no Tailwind start or format, and an old Tailwind ui.css comes back as a Bootstrap one with the same widths", async ({ page, request }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-builder");
  await expect(page.getByRole("button", { name: /^Tailwind CSS/ })).toHaveCount(0);
  const old = (await (await request.get("/ui.css")).text())
    .replace(/^\/\*! ui\.css · Default · version [\d.]+ ·/, "/*! ui.css (Tailwind v4) · Wind shop · version 6 ·")
    .replace('"name":"Default"', '"name":"Wind shop"')
    .replace('"breakpointPreset":"bootstrap"', '"breakpointPreset":"tailwind"')
    .replace(/"breakpoints":\{[^}]*\}/, '"breakpoints":{"sm":640,"md":768,"lg":1024,"xl":1280,"xxl":1536}');
  expect(old).toMatch(/^\/\*! ui\.css \(Tailwind v4\) · Wind shop · version 6 ·/);
  expect(old).toContain('"breakpointPreset":"tailwind"');
  await page.getByRole("button", { name: /^Open my ui\.css/ }).click();
  await page.getByLabel("Open a ui.css or purpletab-theme.json").setInputFiles({ name: "ui.css", mimeType: "text/css", buffer: Buffer.from(old) });
  await expect(page.getByText(/^Opened ui\.css \(Wind shop\)/)).toBeVisible();
  await step(page, "Get file");
  await expect(page.getByRole("group", { name: "Your project uses" })).toHaveCount(0);
  await expect(page.getByText("Other frameworks")).toHaveCount(0);
  await expect(page.getByText("Add one line after Bootstrap, in your layout.")).toBeVisible();
  const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download ui.css" }).click()]);
  const css = readFileSync((await d.path())!, "utf8");
  expect(css).toMatch(/^\/\*! ui\.css · Wind shop · version \d+\.\d+\.\d+ ·/);
  expect(css).not.toContain("@theme");
  expect(css).toContain(".ui-btn {");
  // Tailwind's widths are kept, as custom ones.
  expect(css).toContain('"breakpointPreset":"custom"');
  expect(css).toContain("@media (min-width: 1024px)");
  expect(errors).toEqual([]);
});

test("opening a template, a ui.css and a Theme Studio file", async ({ page }) => {
  await page.goto("/theme-builder");
  await page.getByRole("button", { name: /^A Bootstrap template/ }).click();
  await page.getByLabel("Choose a CSS file").setInputFiles(TEMPLATE);
  await expect(page.getByText(/^Read template\.css: brand #2a7de1/)).toBeVisible();

  await page.getByRole("button", { name: /^Open my ui\.css/ }).click();
  const css = (await (await page.request.get("/ui.css")).text()).replace('"name":"Default"', '"name":"Opened shop"').replace('"primary":"#4f46e5"', '"primary":"#be185d"');
  await page.getByLabel("Open a ui.css or purpletab-theme.json").setInputFiles({ name: "ui.css", mimeType: "text/css", buffer: Buffer.from(css) });
  await expect(page.getByText("Opened ui.css (Opened shop). All settings are back.")).toBeVisible();
  await expect(page.getByLabel("Theme name")).toHaveValue("Opened shop");

  const json = JSON.stringify({ name: "Rose shop", brand: "#e11d48", neutral: "slate", radius: 0.75, font: "inter" });
  await page.getByLabel("Open a ui.css or purpletab-theme.json").setInputFiles({ name: "purpletab-theme.json", mimeType: "application/json", buffer: Buffer.from(json) });
  await expect(page.getByText(/Opened purpletab-theme\.json from Theme Studio: brand #e11d48/)).toBeVisible();
  await step(page, "Colours");
  await expect(page.getByLabel("Brand colour code")).toHaveValue("#e11d48");
});

test("a theme made here shows in the component library", async ({ page }) => {
  await page.goto("/theme-builder");
  await page.getByLabel("Theme name").fill("Library test");
  await step(page, "Colours");
  await page.getByLabel("Brand colour code").fill("#b45309");
  await page.waitForTimeout(500); // saved a moment after the last change
  await step(page, "Get file");
  await page.getByRole("link", { name: "Open the component library in this theme" }).click();
  await page.goto("/components/button");
  await expect(page.getByLabel("Theme for the examples")).toHaveText("Library test");
  const article = page.getByRole("article", { name: "Button: Colours", exact: true });
  await article.scrollIntoViewIfNeeded();
  await expect.poll(() => article.frameLocator("iframe").locator(".ui-btn").first().evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(180, 83, 9)");
});

test("on a phone: settings and preview take turns, with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/theme-builder");
  await expect(page.getByRole("region", { name: "Theme settings" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Live preview" })).toBeHidden();
  await page.getByRole("group", { name: "Show" }).getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("region", { name: "Live preview" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("your own font: upload, preview, kept after a reload, and the ZIP with the files", async ({ page }) => {
  const errors = watchErrors(page);
  const woff2 = readFileSync(join(__dirname, "..", "public", "vendor", "fonts", "inter.woff2"));
  await page.goto("/theme-builder");
  await step(page, "Text");
  await page.getByLabel("Upload your font files").setInputFiles([
    { name: "Satoshi-Bold.woff2", mimeType: "font/woff2", buffer: woff2 },
    { name: "Satoshi-Regular.woff2", mimeType: "font/woff2", buffer: woff2 },
    { name: "notes.woff2", mimeType: "font/woff2", buffer: Buffer.from("not a font at all") },
  ]);
  await expect(page.getByLabel("Font name")).toHaveValue("Satoshi");
  await expect(page.getByText("Not added: notes.woff2: not a woff2 font file.")).toBeVisible();
  await expect(page.getByLabel("Weight of Satoshi-Bold.woff2")).toHaveAttribute("data-value", "700");
  await expect(page.getByLabel("Font", { exact: true })).toHaveAttribute("data-value", "custom");

  // The preview uses it, under its own ui- name.
  const frameFont = () =>
    preview(page)
      .locator(".ui-btn")
      .first()
      .evaluate((el) => ({ family: getComputedStyle(el).fontFamily, loaded: el.ownerDocument.fonts.check('600 16px "ui-Satoshi"') }));
  await expect.poll(frameFont).toEqual({ family: "ui-Satoshi, ui-sans-serif, system-ui, sans-serif", loaded: true });

  // Kept in this browser: still there after a reload.
  await page.waitForTimeout(500);
  await page.reload();
  await step(page, "Text");
  await expect(page.getByLabel("Font name")).toHaveValue("Satoshi");
  await expect.poll(frameFont).toEqual({ family: "ui-Satoshi, ui-sans-serif, system-ui, sans-serif", loaded: true });

  await step(page, "Get file");
  await expect(page.getByText("2. Save your font files in a fonts folder next to ui.css, in public/css/fonts.")).toBeVisible();
  const [zip] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download ui.css with the fonts (ZIP)" }).click()]);
  const JSZip = (await import("jszip")).default;
  const z = await JSZip.loadAsync(readFileSync((await zip.path())!));
  expect(Object.keys(z.files).sort()).toEqual(["fonts/", "fonts/Satoshi-Bold.woff2", "fonts/Satoshi-Regular.woff2", "ui.css"]);
  const css = await z.file("ui.css")!.async("string");
  expect(css).toContain('font-family: "ui-Satoshi";');
  expect(css).toContain('src: url("fonts/Satoshi-Bold.woff2") format("woff2");');
  expect((await z.file("fonts/Satoshi-Bold.woff2")!.async("uint8array")).byteLength).toBe(woff2.byteLength);

  // Removing it goes back to the page's font.
  await step(page, "Text");
  await page.getByRole("button", { name: "Remove the uploaded font" }).click();
  await expect(page.getByLabel("Font", { exact: true })).toHaveAttribute("data-value", "inherit");
  expect(errors).toEqual([]);
});

test("a ui.css with an uploaded font, opened where its files aren't, says so", async ({ page }) => {
  const css = (await (await page.request.get("/ui.css")).text()).replace('"font":"inherit","customFont":null', '"font":"custom","customFont":{"family":"Satoshi","faces":[{"file":"Satoshi-Regular.woff2","weight":400,"style":"normal","variable":false}]}');
  expect(css).toContain('"font":"custom"');
  await page.goto("/theme-builder");
  await page.getByRole("button", { name: /^Open my ui\.css/ }).click();
  await page.getByLabel("Open a ui.css or purpletab-theme.json").setInputFiles({ name: "ui.css", mimeType: "text/css", buffer: Buffer.from(css) });
  await step(page, "Text");
  await expect(page.getByText(/This theme uses Satoshi, but its files aren.t in this browser/)).toBeVisible();
  await page.getByLabel("Upload your font files").setInputFiles({ name: "Satoshi-Regular.woff2", mimeType: "font/woff2", buffer: readFileSync(join(__dirname, "..", "public", "vendor", "fonts", "inter.woff2")) });
  await expect(page.getByLabel("Font name")).toHaveValue("Satoshi");
});

test("the component library shows a theme's uploaded font", async ({ page }) => {
  await page.goto("/theme-builder");
  await page.getByLabel("Theme name").fill("Font test");
  await step(page, "Text");
  await page.getByLabel("Upload your font files").setInputFiles({ name: "Satoshi-Regular.woff2", mimeType: "font/woff2", buffer: readFileSync(join(__dirname, "..", "public", "vendor", "fonts", "inter.woff2")) });
  await expect(page.getByLabel("Font name")).toHaveValue("Satoshi");
  await page.waitForTimeout(500); // saved a moment after the last change
  await step(page, "Get file");
  await page.getByRole("link", { name: "Open the component library in this theme" }).click();
  await page.goto("/components/button");
  const article = page.getByRole("article", { name: "Button: Colours", exact: true });
  await article.scrollIntoViewIfNeeded();
  await expect
    .poll(() => article.frameLocator("iframe").locator(".ui-btn").first().evaluate((el) => el.ownerDocument.fonts.check('600 16px "ui-Satoshi"') && getComputedStyle(el).fontFamily.startsWith("ui-Satoshi")), { timeout: 20_000 })
    .toBe(true);
});
