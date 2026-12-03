import { expect, test, type Page } from "@playwright/test";
import { pick, watchErrors } from "./helpers";

/** The background colour of the first element matching `selector` in an example's preview. */
/** Preview frames load lazily and can be slow when many tests run at once. */
const slow = expect.configure({ timeout: 20_000 });

const previewBg = async (page: Page, article: string, selector: string) => {
  // Previews only load near the screen.
  const box = page.getByRole("article", { name: article, exact: true });
  await box.scrollIntoViewIfNeeded();
  return box
    .frameLocator("iframe")
    .locator(selector)
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundColor, null, { timeout: 5000 });
};

test("the component library: index, search, and a component's page", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = watchErrors(page);
  await page.goto("/components");
  await expect(page.getByRole("heading", { name: "Components", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download ui.css (default look)" })).toHaveAttribute("href", "/ui.css");
  // Ctrl+K search finds components and their examples.
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox", { name: "Search tools, components and icons" }).fill("tab");
  await page.getByRole("dialog", { name: "Search" }).getByRole("option", { name: /^Tabs/ }).first().click();
  await slow(page).toHaveURL(/\/components\/tabs$/);
  await expect(page.getByRole("heading", { name: "Tabs", level: 1 })).toBeVisible();

  await page.goto("/components/input");
  await expect(page.getByRole("heading", { name: "Text field", level: 1 })).toBeVisible();
  const example = page.getByRole("article", { name: "Text field: With an error" });
  await expect(example.frameLocator("iframe").locator(".ui-input.is-invalid")).toBeVisible();
  // HTML first; Blade is one click away.
  const codeToShow = page.getByRole("group", { name: "Code to show" });
  await expect(codeToShow.getByRole("button")).toHaveText(["HTML", "Blade"]);
  await example.getByRole("button", { name: "HTML", exact: true }).click();
  await expect(example.locator("pre code")).toContainText('class="ui-input is-invalid"');
  await codeToShow.getByRole("button", { name: "Blade" }).click();
  await expect(example.locator("pre code")).toContainText("<x-pt.input");
  await example.getByRole("button", { name: /^Copy Blade/ }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("<x-pt.input");
  // The page's choice is remembered for every example.
  await codeToShow.getByRole("button", { name: "HTML" }).click();
  const basic = page.getByRole("article", { name: "Text field: Basic" });
  await basic.getByRole("button", { name: "HTML", exact: true }).click();
  await expect(basic.locator("pre code")).toContainText('class="ui-input"');
  await expect(page.getByRole("heading", { name: "Options" })).toBeVisible();
  await expect(page.getByText("resources/views/components/pt/input.blade.php").first()).toBeVisible();
  // The default look, until you open your own ui.css. No saved themes are offered here.
  await expect(page.getByRole("button", { name: "Use my ui.css…" })).toBeVisible();
  await expect(page.getByLabel("Theme for the examples")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Next/ })).toHaveAttribute("href", "/components/textarea");
  expect(errors).toEqual([]);
});

test("every old component page still exists", async ({ request }) => {
  for (const id of ["modal", "confirm-delete", "pagination", "layout", "auth-layout", "tooltip", "steps"]) expect((await request.get(`/components/${id}`)).status(), id).toBe(200);
});

test("examples follow dark mode", async ({ page }) => {
  await page.goto("/components/button");
  const article = "Button: Colours";
  await slow.poll(() => previewBg(page, article, ".ui-btn")).toBe("rgb(79, 70, 229)");
  await page.getByRole("group", { name: "Light or dark examples" }).getByRole("button", { name: "Dark" }).click();
  await expect.poll(() => page.getByRole("article", { name: article, exact: true }).frameLocator("iframe").locator("html").getAttribute("data-bs-theme", { timeout: 2000 })).toBe("dark");
});

test("Use my ui.css shows the examples in that file's theme, in this tab only", async ({ page, context, request }) => {
  const css = await (await request.get("/ui.css")).text();
  const mine = css.replace('"name":"Default"', '"name":"Teal shop"').replace('"primary":"#4f46e5"', '"primary":"#0f766e"');
  await page.goto("/components/badge");
  // A file without settings is turned down with a message.
  await page.getByLabel("Open a ui.css file").setInputFiles({ name: "other.css", mimeType: "text/css", buffer: Buffer.from("body { color: red }") });
  await expect(page.getByText("That file has no Theme Builder settings.")).toBeVisible();
  await page.getByLabel("Open a ui.css file").setInputFiles({ name: "ui.css", mimeType: "text/css", buffer: Buffer.from(mine) });
  await expect(page.getByLabel("Theme for the examples")).toHaveText("Teal shop");
  // It stays while you move between pages in this tab…
  await page.goto("/components/button");
  await slow.poll(() => previewBg(page, "Button: Colours", ".ui-btn")).toBe("rgb(15, 118, 110)");
  // …the default look is one pick away…
  await pick(page, "Theme for the examples", "Default look");
  await slow.poll(() => previewBg(page, "Button: Colours", ".ui-btn")).toBe("rgb(79, 70, 229)");
  await pick(page, "Theme for the examples", "Teal shop");
  await slow.poll(() => previewBg(page, "Button: Colours", ".ui-btn")).toBe("rgb(15, 118, 110)");
  // …and it isn't saved as a theme: Theme Builder doesn't list it, and a new tab starts on the default look.
  expect(await page.evaluate(() => localStorage.getItem("purpletab:ui-themes"))).toBeNull();
  const other = await context.newPage();
  await other.goto("/components/button");
  await expect(other.getByRole("button", { name: "Use my ui.css…" })).toBeVisible();
  await other.close();
  // Stop using it: back to the default look.
  await pick(page, "Theme for the examples", "Stop using Teal shop");
  await expect(page.getByRole("button", { name: "Use my ui.css…" })).toBeVisible();
  await slow.poll(() => previewBg(page, "Button: Colours", ".ui-btn")).toBe("rgb(79, 70, 229)");
});

test("the button playground: sizes by screen width and forced states", async ({ page }) => {
  await page.goto("/components/button");
  const frame = page.frameLocator('iframe[title="Playground preview"]');
  const btn = frame.locator(".ui-btn");
  await expect.poll(() => btn.evaluate((el) => el.getBoundingClientRect().height)).toBe(32);
  await page.getByRole("group", { name: "Preview width" }).getByRole("button", { name: "tablet" }).click();
  await expect.poll(() => btn.evaluate((el) => el.getBoundingClientRect().height)).toBe(46);
  await page.getByRole("group", { name: "Code to show" }).getByRole("button", { name: "Blade" }).click();
  await pick(page, "Show the state", "focus");
  await expect.poll(() => btn.evaluate((el) => getComputedStyle(el).boxShadow)).toContain("0px 0px 0px 4px");
  await expect(page.locator("#playground pre code")).toContainText('<x-pt.button size="sm" size-md="lg" icon="check">Save order</x-pt.button>');
});

test("the Tailwind switch: Tailwind HTML, native pop-ups, and the Tailwind ui.css", async ({ page, request }) => {
  const errors = watchErrors(page);
  const file = await request.get("/ui-tailwind.css");
  expect(file.headers()["content-type"]).toContain("text/css");
  const twCss = await file.text();
  expect(twCss).toContain("@theme inline {");
  expect(twCss).not.toContain("--breakpoint-");

  await page.goto("/components/button");
  await page.getByRole("group", { name: "Framework" }).getByRole("button", { name: "Tailwind" }).click();
  await expect(page.getByText('@import "./ui.css";').first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Download ui.css for Tailwind (default look)" })).toHaveAttribute("href", "/ui-tailwind.css");
  await page.getByRole("group", { name: "Code to show" }).getByRole("button", { name: "HTML" }).click();
  const colours = page.getByRole("article", { name: "Button: Colours", exact: true });
  await colours.getByRole("button", { name: "Tailwind HTML", exact: true }).click();
  await expect(colours.locator("pre code")).toContainText("bg-ui-success");
  await expect(colours.locator("pre code")).not.toContainText('class="ui-btn');

  // Remembered, and components that need Bootstrap's JavaScript get the browser's own <dialog>.
  await page.goto("/components/modal");
  await expect(page.getByRole("group", { name: "Framework" }).getByRole("button", { name: "Tailwind" })).toHaveAttribute("aria-pressed", "true");
  const modal = page.getByRole("article", { name: "Pop-up (modal): With buttons at the bottom", exact: true });
  await modal.getByRole("button", { name: "Tailwind HTML", exact: true }).click();
  await expect(modal.locator("pre code")).toContainText("<dialog");
  await expect(modal.locator("pre code")).not.toContainText("data-bs-");
  await page.getByRole("group", { name: "Code to show" }).getByRole("button", { name: "Blade" }).click();
  await modal.getByRole("button", { name: "Blade", exact: true }).click();
  await expect(modal.getByText(/This Blade component uses Bootstrap.s JavaScript/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("full-screen layouts don't make their preview grow forever", async ({ page }) => {
  for (const [path, article] of [
    ["/components/layout", "Page layout: A page"],
    ["/components/auth-layout", "Login page layout: Log in"],
  ]) {
    await page.goto(path);
    const box = page.getByRole("article", { name: article, exact: true });
    await box.scrollIntoViewIfNeeded();
    const frame = box.locator("iframe");
    await slow(box.frameLocator("iframe").locator(".ui-card")).toBeVisible();
    const height = () => frame.evaluate((f) => f.getBoundingClientRect().height);
    await page.waitForTimeout(500);
    const first = await height();
    await page.waitForTimeout(1000);
    expect(await height(), path).toBe(first);
    expect(first, path).toBeLessThan(700);
  }
});
