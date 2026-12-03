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

test("a Tailwind project gets the Tailwind v4 ui.css, and can switch back", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-builder");
  await page.getByRole("button", { name: /^Tailwind CSS/ }).click();
  await step(page, "Get file");
  const uses = page.getByRole("group", { name: "Your project uses" });
  await expect(uses.getByRole("button", { name: "Tailwind v4" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("2. Import it after Tailwind, in resources/css/app.css.")).toBeVisible();
  const download = async () => {
    const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download ui.css" }).click()]);
    return readFileSync((await d.path())!, "utf8");
  };
  const tw = await download();
  expect(tw).toMatch(/^\/\*! ui\.css \(Tailwind v4\)/);
  expect(tw).toContain("@theme inline {");
  expect(tw).toContain("--color-ui-primary: var(--ui-primary);");
  expect(tw).toContain("@utility ring-ui {");
  expect(tw).toContain("@layer components {");
  expect(tw).not.toContain("@import url(");
  expect(tw).not.toContain("--breakpoint-"); // the project's own sm: md: lg: stay as they are

  await uses.getByRole("button", { name: "Bootstrap" }).click();
  await expect(page.getByText("Add one line after Bootstrap, in your layout.")).toBeVisible();
  const bs = await download();
  expect(bs).not.toContain("@theme");
  expect(bs).toContain(".ui-btn {");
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
  await expect(page.getByLabel("Theme for the examples").locator("option:checked")).toHaveText("Library test");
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
