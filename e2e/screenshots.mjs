// Capture screenshots of the main screens for review and for the docs.
// Usage: npm run build && npm run start -- -p 3100, then: node e2e/screenshots.mjs docs/screenshots
import { chromium } from "@playwright/test";
import UPNG from "upng-js";

const out = process.argv[2] || "screenshots";
const base = process.env.BASE_URL || "http://localhost:3100";

function photo(w, h) {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      rgba[i] = 40 + (x / w) * 120;
      rgba[i + 1] = 30 + (y / h) * 90;
      rgba[i + 2] = 120 + ((x + y) / (w + h)) * 135;
      rgba[i + 3] = 255;
    }
  return Buffer.from(UPNG.encode([rgba.buffer], w, h, 0));
}

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
// Wait for entrance animations (page, cards, menus) to finish so shots show the settled state.
const settle = () =>
  page.evaluate(() =>
    Promise.all(
      document.getAnimations()
        .filter((x) => x.effect?.getTiming().iterations !== Infinity && !(x.timeline && !(x.timeline instanceof DocumentTimeline)))
        .map((x) => x.finished.catch(() => {})),
    ),
  );
const shot = async (name, full = false) => {
  await settle();
  return page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
};

await page.goto(base + "/");
await shot("01-home");
await shot("01-home-full", true);
await page.getByRole("banner").getByRole("button", { name: "Tools", exact: true }).hover();
await page.waitForTimeout(400);
await shot("02-mega-menu");
await page.mouse.move(700, 900);

await page.goto(base + "/compress-image");
await page
  .locator('input[type="file"]')
  .first()
  .setInputFiles([
    { name: "sunset.png", mimeType: "image/png", buffer: photo(1600, 1000) },
    { name: "team.png", mimeType: "image/png", buffer: photo(1200, 900) },
    { name: "product.png", mimeType: "image/png", buffer: photo(900, 900) },
  ]);
await page.waitForTimeout(600);
await shot("03-tool");
await page.getByRole("button", { name: "Compress 3 images" }).click();
await page.getByRole("heading", { name: /^Done\./ }).waitFor({ timeout: 30000 });
await page.waitForTimeout(400);
await shot("04-result", true);

await page.goto(base + "/theme-builder");
await page.waitForTimeout(500);
await shot("05-theme-builder", true);

await page.goto(base + "/icon-refactor");
await page.getByRole("button", { name: /Try a sample logo/ }).click();
await page.getByRole("button", { name: "Next →" }).click();
await page.waitForTimeout(500);
await shot("06-icon-refactor");

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/");
await shot("07-phone-home");
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(300);
await shot("08-phone-menu");

await browser.close();
console.log("saved to", out);
