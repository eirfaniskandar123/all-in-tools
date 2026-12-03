import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { watchErrors } from "./helpers";

test("icon library: search, copy in every format, and download", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = watchErrors(page);
  await page.goto("/icons");
  await expect(page.getByRole("heading", { name: "Icons", level: 1 })).toBeVisible();
  // The count above the grid (the facts line says it too).
  await expect(page.getByText(/^2,1\d\d icons$/).last()).toBeVisible();

  // Everyday words find the icon: "delete" finds the bin.
  await page.getByLabel("Search icons").fill("delete");
  const trash = page.locator('button[title="trash"]');
  await trash.click();
  await expect(page).toHaveURL(/#trash$/);
  const panel = page.getByRole("complementary", { name: "Icon: trash" });
  await expect(panel.getByText("Also called trash-2")).toBeVisible();

  const code = panel.locator("pre code").first();
  await panel.getByRole("button", { name: "Blade", exact: true }).click();
  await expect(code).toHaveText('<x-pt.icon name="trash" />');
  await expect(panel.getByText("resources/views/icons/trash.blade.php")).toBeVisible();

  // Size and colour go into the code.
  await page.getByRole("group", { name: "Icon size" }).getByRole("button", { name: "32" }).click();
  await page.getByRole("group", { name: "Icon colour" }).getByRole("button", { name: "Brand" }).click();
  await expect(code).toHaveText('<x-pt.icon name="trash" size="32" class="ui-text-primary" />');
  await panel.getByRole("button", { name: "HTML", exact: true }).click();
  await expect(code).toContainText('class="ui-icon ui-text-primary" style="width: 32px; height: 32px"');
  await panel.getByRole("button", { name: "Tailwind", exact: true }).click();
  await expect(code).toContainText('class="size-8 shrink-0 text-ui-primary-text"');
  await panel.getByRole("button", { name: /^Copy trash as Tailwind/ }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('class="size-8 shrink-0 text-ui-primary-text"');

  // Remembered on the next visit.
  await page.reload();
  await expect(page.getByRole("group", { name: "Icon size" }).getByRole("button", { name: "32" })).toHaveAttribute("aria-pressed", "true");

  // The icon in ui.css buttons, previewed in the library's theme.
  await expect(page.getByRole("complementary", { name: "Icon: trash" }).frameLocator("iframe").locator(".ui-btn-icon svg")).toBeVisible();

  const [svg] = await Promise.all([page.waitForEvent("download"), page.getByRole("complementary").getByRole("button", { name: "SVG", exact: true }).click()]);
  expect(svg.suggestedFilename()).toBe("trash.svg");
  expect(readFileSync((await svg.path())!, "utf8")).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="32" height="32"/);
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("complementary").getByRole("button", { name: "PNG", exact: true }).click()]);
  expect(readFileSync((await png.path())!).subarray(1, 4).toString()).toBe("PNG");

  // No match: a friendly message with words to try.
  await page.getByLabel("Search icons").fill("qqqzzz");
  await expect(page.getByText("No icons match “qqqzzz”.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("categories narrow the grid", async ({ page }) => {
  await page.goto("/icons");
  await page.getByRole("group", { name: "Categories" }).getByRole("button", { name: "Shopping" }).click();
  await expect(page.getByText(/^\d+ of 2,1\d\d icons$/)).toBeVisible();
  await expect(page.locator('button[title="shopping-cart"]')).toBeVisible();
});

test("icon maker: presets, PNG, and on to Icon Refactor", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/icons#trash");
  await page.getByRole("complementary", { name: "Icon: trash" }).getByRole("button", { name: "Open in Icon maker" }).click();
  await expect(page).toHaveURL(/#maker$/);
  const presets = page.getByRole("group", { name: "Start from" });
  await expect(page.getByText("trash · App icon")).toBeVisible();
  await presets.getByRole("button", { name: "Feature" }).click();
  await expect(presets.getByRole("button", { name: "Feature" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("trash · Feature")).toBeVisible();
  // Changing a setting leaves the preset.
  await page.getByRole("group", { name: "Background shape" }).getByRole("button", { name: "Square" }).click();
  await expect(page.getByText("trash · Custom")).toBeVisible();

  await page.getByRole("group", { name: "Export size" }).getByRole("button", { name: "128" }).click();
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "PNG", exact: true }).click()]);
  expect(png.suggestedFilename()).toBe("trash-128.png");
  const bytes = readFileSync((await png.path())!);
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  expect(bytes.readUInt32BE(16)).toBe(128); // width in the PNG header

  await page.getByRole("button", { name: "Open it in Icon Refactor" }).click();
  await expect(page).toHaveURL(/\/icon-refactor$/);
  await expect(page.getByRole("button", { name: "Next →" })).toBeEnabled();
  expect(errors).toEqual([]);
});

test("on a phone: details open in a sheet, with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/icons");
  await page.getByLabel("Search icons").fill("home");
  await page.locator('button[title="house"]').click();
  const sheet = page.getByRole("dialog", { name: "Icon: house" });
  await expect(sheet).toBeVisible();
  // Pinned to the bottom of the screen, once its slide-in has finished.
  await expect.poll(async () => Math.round(((b) => b.y + b.height)((await sheet.boundingBox())!))).toBe(844);
  await expect(sheet.getByRole("button", { name: "Close" })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(page.locator('button[title="house"]')).toBeFocused();
});

test("scrolling: the search bar stays at the top, with nothing showing above or through it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/icons");
  const bar = page.getByLabel("Search icons").locator("xpath=ancestor::div[contains(@class,'sticky')][1]");
  await expect(page.locator('button[title="a-arrow-down"]')).toBeVisible();
  await page.mouse.wheel(0, 1500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  const box = (await bar.boundingBox())!;
  expect(Math.round(box.y)).toBe(0);
  // Whatever is at the top of the screen and just under the search box belongs to the bar, not an icon.
  const hits = await page.evaluate(([y1, y2]) => [5, y1, y2].map((y) => !!document.elementFromPoint(640, y)?.closest("ul button[title]")), [Math.round(box.height / 2), Math.round(box.height - 3)]);
  expect(hits).toEqual([false, false, false]);
  // The details panel sits below the bar.
  const panel = (await page.getByRole("complementary", { name: /^Icon:/ }).boundingBox())!;
  expect(panel.y).toBeGreaterThanOrEqual(box.y + box.height);
});
