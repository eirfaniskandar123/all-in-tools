import { expect, test, type Page } from "@playwright/test";
import JSZip from "jszip";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { watchErrors } from "./helpers";

const FIXTURE = join(__dirname, "..", "src", "lib", "theme-studio", "kit", "fixtures", "template.css");

const preview = (page: Page) => page.frameLocator('iframe[title="Preview of a Bootstrap page with your theme"]');

/** The computed background of the first element matching the selector in the preview. */
const previewBg = (page: Page, selector: string) =>
  page
    .locator('iframe[title="Preview of a Bootstrap page with your theme"]')
    .evaluate((f: HTMLIFrameElement, sel) => {
      const el = f.contentDocument!.querySelector(sel);
      return el ? getComputedStyle(el).backgroundColor : null;
    }, selector);

/** color-mix() results come back as color(srgb r g b); turn them into rgb(…) to compare. */
function toRgb(v: string | null) {
  const m = v?.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/);
  return m ? `rgb(${m.slice(1).map((n) => Math.round(Number(n) * 255)).join(", ")})` : v;
}

test("the preview is a real Bootstrap page that follows the main colour", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-studio");
  await expect(preview(page).getByRole("button", { name: "Save order" }).first()).toBeVisible();
  await page.getByLabel("Brand colour code").fill("#2563eb");
  await expect.poll(() => previewBg(page, ".btn-primary")).toBe("rgb(37, 99, 235)");
  // The colour classes are built with color-mix from the colour variable.
  expect(toRgb(await previewBg(page, ".badge.text-bg-success"))).toBe("rgb(25, 135, 84)");
  // Changing only --bs-primary (as someone editing the theme file would) changes the classes too.
  await page.locator('iframe[title="Preview of a Bootstrap page with your theme"]').evaluate((f: HTMLIFrameElement) => f.contentDocument!.documentElement.style.setProperty("--bs-primary", "#ff0000"));
  await expect.poll(() => previewBg(page, ".btn-primary")).toBe("rgb(255, 0, 0)");
  // Corners: Sharp sets every part to 0.
  await page.getByRole("button", { name: "Sharp", exact: true }).click();
  await expect
    .poll(() => page.locator('iframe[title="Preview of a Bootstrap page with your theme"]').evaluate((f: HTMLIFrameElement) => getComputedStyle(f.contentDocument!.querySelector(".btn-primary")!).borderTopLeftRadius))
    .toBe("0px");
  expect(errors).toEqual([]);
});

test("Colours and Readability tabs list every colour and copy shades", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/theme-studio");
  await page.getByLabel("New colour name").fill("Brand 2");
  await page.getByRole("button", { name: "Add colour" }).click();
  await expect(page.getByText("Added. Use btn-brand-2")).toBeVisible();
  await page.getByLabel("New colour name").fill("white");
  await page.getByRole("button", { name: "Add colour" }).click();
  await expect(page.getByText(/Bootstrap already uses "white"/)).toBeVisible();

  await page.getByRole("tab", { name: /Colours/ }).click();
  await expect(page.getByRole("tab", { name: /Colours/ })).toContainText("9");
  // Clicking anywhere on a row shows that colour's shades.
  await page.getByRole("row", { name: /success/ }).getByText("Bootstrap").click();
  await expect(page.getByRole("heading", { name: "success shades" })).toBeVisible();
  await page.getByRole("button", { name: "brand-2", exact: true }).click();
  await expect(page.getByRole("heading", { name: "brand-2 shades" })).toBeVisible();
  await page.getByRole("button", { name: /^Copy brand-2 500/ }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^#[0-9A-F]{6}$/);

  await page.getByRole("tab", { name: /Readability/ }).click();
  await expect(page.getByText("Text on brand-2 button")).toBeVisible();
});

test("a Bootstrap template's CSS is read and the kit follows it", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-studio");
  await page.getByRole("button", { name: "My Bootstrap template" }).click();
  await expect(page.getByText("Which file do I upload?")).toBeVisible();
  await page.getByLabel("Choose your template's CSS file").setInputFiles(FIXTURE);
  await expect(page.getByLabel("Brand colour code")).toHaveValue("#2a7de1");
  await expect(page.getByRole("tab", { name: /Template/ })).toBeVisible();
  await expect(page.getByText(/in your template need a look/)).toBeVisible();
  await expect(page.locator("#project")).toHaveText("Laravel + your template's CSS");
  await page.getByRole("tab", { name: /Template/ }).click();
  await expect(page.getByRole("heading", { name: "What we noticed" })).toBeVisible();
  // The template's extra colours can be removed; Bootstrap's own can't.
  await expect(page.getByRole("button", { name: "Remove secondary" })).toHaveCount(0);
  await page.getByRole("button", { name: "Remove muted" }).click();
  await expect(page.getByLabel("muted colour")).toHaveCount(0);

  await page.getByRole("tab", { name: "Use in your project" }).click();
  await expect(page.getByRole("heading", { name: "Turn off the template's colour switcher" })).toBeVisible();
  await expect(page.getByText("public/assets/css/purpletab-theme.css").first()).toBeVisible();
  // A path with ".." is refused.
  await page.getByLabel("Where is your template's CSS file?").fill("../x.css");
  await expect(page.getByText(/Use the path inside public/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("the kit downloads as a ZIP with the files where Laravel expects them", async ({ page }) => {
  await page.goto("/theme-studio");
  await page.getByLabel("Theme name").fill("Acme Shop");
  await page.getByRole("tab", { name: "Use in your project" }).click();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /^Download acme-shop-purpletab-kit\.zip/ }).click()]);
  expect(dl.suggestedFilename()).toBe("acme-shop-purpletab-kit.zip");
  const zip = await JSZip.loadAsync(readFileSync((await dl.path())!));
  const names = Object.keys(zip.files);
  for (const f of [
    "resources/sass/purpletab/_tokens.scss",
    "resources/sass/purpletab/_theme.scss",
    "resources/views/components/ui/button.blade.php",
    "resources/views/components/ui/layout.blade.php",
    "resources/views/purpletab/styleguide.blade.php",
    "routes/purpletab.php",
    "purpletab-theme.json",
    "PURPLETAB-INSTALL.md",
  ])
    expect(names).toContain(f);
  expect(await zip.file("resources/sass/purpletab/_tokens.scss")!.async("string")).toContain("#7c3aed");

  // CDN projects get a CSS file instead.
  await page.getByLabel("Your project", { exact: true }).selectOption("cdn");
  await expect(page.getByText("public/css/purpletab-theme.css").first()).toBeVisible();
});

test("purpletab-theme.json opens the theme again", async ({ page }) => {
  await page.goto("/theme-studio");
  await page.getByLabel("Theme name").fill("Round trip");
  await page.getByLabel("Brand colour code").fill("#e11d48");
  await page.getByRole("button", { name: "Rounded", exact: true }).click();
  await page.getByRole("tab", { name: "Use in your project" }).click();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /purpletab-kit\.zip/ }).click()]);
  const json = await (await JSZip.loadAsync(readFileSync((await dl.path())!))).file("purpletab-theme.json")!.async("string");

  await page.reload();
  await page.getByRole("tab", { name: "Style" }).click();
  await page.getByRole("button", { name: "Import" }).click();
  await page.getByLabel("Paste your theme code").fill(json);
  await page.getByRole("button", { name: "Use this code" }).click();
  await expect(page.getByLabel("Theme name")).toHaveValue("Round trip");
  await expect(page.getByLabel("Brand colour code")).toHaveValue("#e11d48");
  await expect(page.getByRole("button", { name: "Rounded", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("Theme Studio imports a theme from code and saves it", async ({ page }) => {
  await page.goto("/theme-studio");
  await page.getByRole("button", { name: "Import" }).click();
  await page.getByLabel("Paste your theme code").fill("$primary: #0d9488;\n$border-radius: .25rem;");
  await page.getByRole("button", { name: "Use this code" }).click();
  await expect(page.getByLabel("Brand colour code")).toHaveValue("#0d9488");
  await expect(page.getByLabel("Theme name")).toHaveValue("Imported theme");
  await page.getByRole("button", { name: "Save theme" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: /Imported theme Zinc · Soft corners/ })).toBeVisible();
});

test("an uploaded font is used and added to the kit", async ({ page }) => {
  await page.goto("/theme-studio");
  await page.getByLabel("Upload your font files").setInputFiles([
    { name: "Satoshi-Regular.woff2", mimeType: "font/woff2", buffer: Buffer.from("not a real font") },
    { name: "Satoshi-Bold.woff2", mimeType: "font/woff2", buffer: Buffer.from("not a real font") },
  ]);
  await expect(page.getByRole("button", { name: "Satoshi · yours" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/Satoshi: weights 400, 700/)).toBeVisible();
  await page.getByRole("tab", { name: "Use in your project" }).click();
  await expect(page.getByText(/Satoshi-Bold\.woff2/)).toBeVisible();
});

test("Components tab shows every component in the theme, linking to the library", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-studio");
  await page.getByRole("tab", { name: "Components" }).click();
  for (const group of ["Actions", "Form inputs", "Data display", "Navigation", "Feedback", "Layout"]) await expect(page.getByRole("heading", { name: group, level: 2 })).toBeVisible();
  await expect(page.getByText(/All 45 components in your theme/)).toBeVisible();
  const link = page.getByRole("link", { name: "Text field: code and options (opens in a new tab)" });
  await expect(link).toHaveAttribute("href", "/components/input");
  await expect(link).toHaveAttribute("target", "_blank");
  // Previews load as they come into view.
  const preview = page.frameLocator('iframe[title="Preview of Text field"]');
  await page.getByRole("heading", { name: "Text field", level: 3 }).scrollIntoViewIfNeeded();
  await expect(preview.locator(".form-control").first()).toBeVisible();
  // Plain HTML sites see snippet names.
  await page.getByLabel("Your project", { exact: true }).selectOption("html");
  await expect(page.getByText("snippets/card.html")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the component library: index, search, and a component's page", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = watchErrors(page);
  await page.goto("/components");
  await expect(page.getByRole("heading", { name: "Component library", level: 1 })).toBeVisible();
  await page.getByPlaceholder(/Search \d+ components/).fill("tab");
  await expect(page.getByRole("link", { name: /^Tabs/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Card/ })).toHaveCount(0);
  await page.getByRole("link", { name: /^Tabs/ }).click();
  await expect(page).toHaveURL(/\/components\/tabs$/);
  await expect(page.getByRole("heading", { name: "Tabs", level: 1 })).toBeVisible();

  await page.goto("/components/input");
  await expect(page.getByRole("heading", { name: "Text field", level: 1 })).toBeVisible();
  const example = page.getByRole("article", { name: "Text field: With an error" });
  await expect(example.frameLocator("iframe").locator(".form-control.is-invalid")).toBeVisible();
  await example.getByRole("button", { name: "Blade", exact: true }).click();
  await expect(example.locator("pre code")).toContainText("<x-ui.input");
  await example.getByRole("button", { name: /^Copy Blade/ }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("<x-ui.input");
  await expect(page.getByRole("heading", { name: "Options" })).toBeVisible();
  await expect(page.getByText("resources/views/components/ui/input.blade.php").first()).toBeVisible();
  await expect(page.getByLabel("Theme for the previews")).toHaveValue("starter-purpletab");
  await expect(page.getByRole("link", { name: /Next/ })).toHaveAttribute("href", "/components/textarea");
  expect(errors).toEqual([]);
});

test("the library shows your own saved theme", async ({ page }) => {
  await page.goto("/theme-studio");
  await page.getByLabel("Brand colour code").fill("#e11d48");
  await page.getByLabel("Theme name").fill("Rose shop");
  await page.getByRole("button", { name: /Save changes/ }).click();
  await page.goto("/components/button");
  await page.getByLabel("Theme for the previews").selectOption({ label: "Rose shop" });
  const btn = page.getByRole("article", { name: "Button: Colours" }).frameLocator("iframe").locator(".btn-primary");
  await expect.poll(() => btn.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(225, 29, 72)");
});

test("other projects still get Tailwind, Bootstrap SCSS and Flutter code", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-studio");
  await page.getByLabel("Brand colour code").fill("#2563eb");
  await page.getByLabel("Your project", { exact: true }).selectOption("other");
  await page.getByRole("tab", { name: "Use in your project" }).click();
  await page.getByRole("button", { name: "Bootstrap 5 (SCSS)" }).click();
  await expect(page.locator("pre code")).toContainText("$primary: #2563eb;");
  await page.getByRole("button", { name: "Tailwind v4" }).click();
  await expect(page.locator("pre code")).toContainText("--color-brand-500: #2563eb;");
  await page.getByRole("button", { name: "Flutter" }).click();
  await expect(page.locator("pre code")).toContainText("Color(0xFF2563EB)");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download", exact: true }).click()]);
  expect(dl.suggestedFilename()).toBe("app_theme.dart");
  expect(errors).toEqual([]);
});

test("Look and feel: looks change the preview, and menus, pop-ups and toasts open in it", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/theme-studio");
  const look = page.getByRole("group", { name: "Look", exact: true });
  const frame = page.locator('iframe[title="Preview of a Bootstrap page with your theme"]');
  const inFrame = page.frameLocator('iframe[title="Preview of a Bootstrap page with your theme"]');
  await expect(inFrame.getByRole("button", { name: "Export" })).toBeVisible();

  // Bold: thick borders in the text colour and hard shadows; it also sets the corner and border settings.
  await look.getByRole("button", { name: "Bold" }).click();
  await expect(page.getByRole("button", { name: "Thick · 2px" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => frame.evaluate((f: HTMLIFrameElement) => getComputedStyle(f.contentDocument!.querySelector(".card")!).boxShadow)).toMatch(/3px 3px 0px/);
  // Soft: no outline on cards.
  await look.getByRole("button", { name: "Soft" }).click();
  await expect(page.getByLabel("Outline around cards")).toHaveAttribute("aria-checked", "false");

  // The menu, the pop-up, the accordion and the toast open inside the preview.
  await inFrame.getByRole("button", { name: "Export" }).click();
  await expect(inFrame.locator(".dropdown-menu.show")).toBeVisible();
  await inFrame.getByRole("button", { name: "Save order" }).first().click();
  await expect(inFrame.locator(".modal.show")).toBeVisible();
  await inFrame.locator(".modal.show").getByRole("button", { name: "Save order" }).click();
  await expect(inFrame.locator(".modal.show")).toHaveCount(0);
  await expect(inFrame.locator(".toast.show")).toBeVisible();
  await inFrame.getByRole("button", { name: "When do late orders ship?" }).click();
  await expect(inFrame.locator("#pt-faq-1.show")).toBeVisible();

  // Motion: the theme file gets the speeds; Off removes them; reduce motion is in the file either way.
  await page.getByRole("group", { name: "Motion", exact: true }).getByRole("button", { name: "Lively" }).click();
  await page.getByRole("tab", { name: "Theme file" }).click();
  await expect(page.locator("pre code").last()).toContainText("--pt-motion-fast: 160ms;");
  await expect(page.locator("pre code").last()).toContainText("@media (prefers-reduced-motion: reduce)");
  await page.getByRole("group", { name: "Motion", exact: true }).getByRole("button", { name: "Off" }).click();
  await expect(page.locator("pre code").last()).toContainText("Motion is off");
  expect(errors).toEqual([]);
});
