import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

test("home lists the tools and filters them", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page).toHaveTitle(/PurpleTab/);
  await expect(page.getByRole("heading", { name: "Every image tool you need, in one tab." })).toBeVisible();
  await page.getByRole("button", { name: /^Convert \d+$/ }).click();
  const grid = page.locator("#tools");
  await expect(grid.getByRole("link", { name: /Convert to WebP/ })).toBeVisible();
  await expect(grid.getByRole("link", { name: /Compress image/ })).toHaveCount(0);
  await page.getByRole("button", { name: /^All \d+$/ }).click();
  await page.getByLabel("Search tools").fill("bootstrap");
  await expect(page.locator("#tools").getByRole("link", { name: /Theme Studio/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mega menu opens on hover and links to tools", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("button", { name: "Code" }).hover();
  const panel = page.getByRole("link", { name: /Theme Studio.*New/ }).first();
  await expect(panel).toBeVisible();
  await panel.click();
  await expect(page).toHaveURL(/\/theme-studio$/);
  await expect(page.getByRole("heading", { level: 1, name: /Theme Studio/ })).toBeVisible();
});

test("keyboard users can open the mega menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("button", { name: "Optimize" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: /Resize image/ }).first()).toBeVisible();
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
});

test("phone menu lists the tools", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Crop image" }).click();
  await expect(page).toHaveURL(/\/crop-image$/);
});

test("planned tools are not shown anywhere", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#tools").getByText("Soon", { exact: true })).toHaveCount(0);
  await expect(page.locator("#tools").getByText("HEIC to JPG")).toHaveCount(0);
  await page.getByRole("banner").getByRole("button", { name: "Convert" }).hover();
  await expect(page.getByRole("link", { name: /Convert to WebP/ }).first()).toBeVisible();
  await expect(page.getByRole("banner").getByText("Image to PDF")).toHaveCount(0);
  await expect(page.getByRole("banner").getByText("Soon", { exact: true })).toHaveCount(0);
  const res = await page.request.get("/heic-to-jpg");
  expect(res.status()).toBe(404);
});

test("featured card animates on hover", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("button", { name: "Code" }).hover();
  const card = page.locator(".featured-card").first();
  await expect(card).toBeVisible();
  const arrow = card.locator(".feat-arrow");
  const before = await arrow.evaluate((el) => getComputedStyle(el).transform);
  await card.hover();
  await expect.poll(() => arrow.evaluate((el) => getComputedStyle(el).transform)).not.toBe(before);
  await expect.poll(() => card.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
});

test("reduced motion turns animations off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const ms = await page.locator(".motion-page").evaluate((el) => parseFloat(getComputedStyle(el).animationDuration) * 1000);
  expect(ms).toBeLessThan(1);
});
