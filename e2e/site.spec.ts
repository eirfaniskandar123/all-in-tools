import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

test("home: two paths, tools by group, and the filters", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page).toHaveTitle(/PurpleTab/);
  await expect(page.getByRole("heading", { level: 1, name: "Tools for your images. A design kit for your app." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "I have an image" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "I'm building an app" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Popular tools" }).getByRole("link", { name: "HEIC to JPG" })).toHaveAttribute("href", "/heic-to-jpg");

  const grid = page.locator("#tools");
  await expect(grid.getByRole("heading", { name: /^Make smaller/ })).toBeVisible();
  await page.getByRole("button", { name: /^Change format \d+$/ }).click();
  await expect(grid.getByRole("link", { name: /Convert to WebP/ })).toBeVisible();
  await expect(grid.getByRole("link", { name: /Compress image/ })).toHaveCount(0);
  await page.getByRole("button", { name: /^All \d+$/ }).click();
  await page.getByLabel("Search tools").fill("theme");
  await expect(grid.getByRole("link", { name: /Theme Builder/ })).toBeVisible();
  await expect(grid.getByRole("heading", { name: /^For developers/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("home: the design kit demo uses the real ui.css", async ({ page }) => {
  await page.goto("/");
  await page.locator("#kit").scrollIntoViewIfNeeded();
  const frame = page.frameLocator('iframe[title="Example app page in the chosen theme"]');
  const send = frame.getByRole("button", { name: "Send receipt" });
  await expect.poll(() => send.evaluate((el) => getComputedStyle(el).backgroundColor), { timeout: 15_000 }).toBe("rgb(124, 58, 237)");
  await page.getByRole("group", { name: "Brand colour" }).getByRole("button", { name: "Brand colour #0d9488" }).click();
  await expect.poll(() => send.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(13, 148, 136)");
  // Bootstrap's own button doesn't change.
  await expect.poll(() => frame.getByRole("button", { name: "Old button" }).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(13, 110, 253)");
  await page.getByRole("group", { name: "Code for" }).getByRole("button", { name: "HTML" }).click();
  await expect(page.locator("#kit pre code")).toContainText('class="ui-btn');
  await expect(page.getByRole("group", { name: "Code for" }).getByRole("button", { name: "Tailwind" })).toHaveCount(0);
});

test("navbar: the Tools menu has every group, and the design kit has its own links", async ({ page }) => {
  await page.goto("/");
  const bar = page.getByRole("banner");
  await expect(bar.getByText("by Eirfan")).toBeVisible();
  await bar.getByRole("button", { name: "Tools", exact: true }).hover();
  for (const g of ["Make smaller", "Change format", "Fix & edit", "Make graphics", "For developers"]) await expect(bar.getByText(g, { exact: true })).toBeVisible();
  await bar.getByRole("link", { name: "Color palette" }).click();
  await expect(page).toHaveURL(/\/color-palette$/);
  // The bar's own Icons link (named with its New tag). While the Tools menu closes, its Icons link
  // is briefly still in the page too.
  const iconsLink = bar.getByRole("link", { name: "Icons New", exact: true });
  await iconsLink.click();
  await expect(page).toHaveURL(/\/icons$/);
  await expect(iconsLink).toHaveAttribute("aria-current", "page");
});

test("keyboard users can open the Tools menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("button", { name: "Tools", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: /Resize image/ }).first()).toBeVisible();
});

test("Ctrl+K searches tools, components and icons", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Search tools, components and icons" });
  await expect(box).toBeFocused();
  await box.fill("heic");
  await expect(page.getByRole("option", { name: /HEIC to JPG/ })).toBeVisible();
  await box.fill("modal");
  await expect(page.getByRole("option", { name: /^Pop-up \(modal\)/ }).first()).toBeVisible();
  await box.fill("trash");
  await page.getByRole("option", { name: /Search icons for “trash”/ }).click();
  await expect(page).toHaveURL(/\/icons#search=trash$/);
  // The Icons page loads its icon data first, which can take a while when tests run side by side.
  await expect(page.getByLabel("Search icons")).toHaveValue("trash", { timeout: 15_000 });
  // Escape closes it.
  await page.keyboard.press("Control+k");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search" })).toHaveCount(0);
});

test("security headers and AdSense tags are present", async ({ page }) => {
  const res = await page.goto("/");
  const h = res!.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-frame-options"]).toBe("DENY");
  await expect(page.locator('meta[name="google-adsense-account"]')).toHaveAttribute("content", "ca-pub-8626316840788846");
  const ads = await page.request.get("/ads.txt");
  expect(await ads.text()).toContain("pub-8626316840788846");
});

test("legal pages mention analytics and advertising", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: /Vercel Web Analytics/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Google AdSense/ })).toBeVisible();
  await page.goto("/terms");
  await expect(page.getByText(/use of PurpleTab/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "4. Code you copy" })).toBeVisible();
});

test("no links to the source code or open-source claims", async ({ page }) => {
  for (const path of ["/", "/about", "/contact", "/terms"]) {
    await page.goto(path);
    await expect(page.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(page.getByText(/MIT License|open-source set of tools|is open source under/)).toHaveCount(0);
  }
});

test("phone menu lists the tools", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: /^Components/ })).toBeVisible();
  await page.getByRole("dialog").getByRole("link", { name: "Crop image" }).click();
  await expect(page).toHaveURL(/\/crop-image$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("planned tools are not shown anywhere", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#tools").getByText("Soon", { exact: true })).toHaveCount(0);
  await expect(page.locator("#tools").getByText("Collage")).toHaveCount(0);
  await page.getByRole("banner").getByRole("button", { name: "Tools", exact: true }).hover();
  await expect(page.getByRole("link", { name: /Convert to WebP/ }).first()).toBeVisible();
  await expect(page.getByRole("banner").getByText("Upscale image")).toHaveCount(0);
  await expect(page.getByRole("banner").getByText("Soon", { exact: true })).toHaveCount(0);
  const res = await page.request.get("/collage");
  expect(res.status()).toBe(404);
});

test("reduced motion turns animations off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const ms = await page.locator(".motion-page").evaluate((el) => parseFloat(getComputedStyle(el).animationDuration) * 1000);
  expect(ms).toBeLessThan(1);
});
