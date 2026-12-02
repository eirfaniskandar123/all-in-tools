import { expect, test, type Page } from "@playwright/test";

/**
 * ui.css on a real Bootstrap 5.3 page. The promise: adding it changes nothing Bootstrap already
 * styles, and the ui- components follow Bootstrap's own dark switch.
 */

const doc = (base: string, withUi: boolean, body: string, html = "") =>
  `<!doctype html><html${html}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
  `<link rel="stylesheet" href="${base}/vendor/bootstrap/bootstrap.min.css">` +
  (withUi ? `<link rel="stylesheet" href="${base}/ui.css">` : "") +
  `</head><body>${body}</body></html>`;

const BOOTSTRAP_PAGE = `
  <nav class="navbar bg-body-tertiary" id="nav"><div class="container"><a class="navbar-brand" href="#" id="brand">Shop</a></div></nav>
  <main class="container py-4">
    <h1 id="h1">Orders</h1>
    <p id="p">Some text with <a href="#" id="link">a link</a>.</p>
    <a href="#" class="btn btn-primary" id="btn">Save</a>
    <button type="button" class="btn btn-outline-secondary btn-sm" id="btn2">Cancel</button>
    <div class="card mt-3" id="card"><div class="card-body" id="card-body"><h5 class="card-title" id="card-title">Order</h5></div></div>
    <label class="form-label" for="f" id="label">Email</label>
    <input class="form-control is-invalid" id="f" value="x">
    <select class="form-select" id="sel"><option>One</option></select>
    <div class="form-check"><input class="form-check-input" type="checkbox" id="chk" checked><label class="form-check-label" for="chk">Yes</label></div>
    <div class="alert alert-info" id="alert">Hello</div>
    <span class="badge text-bg-success" id="badge">Paid</span>
    <div class="progress" id="progress"><div class="progress-bar" style="width: 40%" id="bar"></div></div>
  </main>`;

async function computed(page: Page) {
  return page.evaluate(() => {
    const out: Record<string, Record<string, string>> = {};
    const els = [document.documentElement, document.body, ...Array.from(document.querySelectorAll("[id]"))];
    for (const el of els) {
      const cs = getComputedStyle(el);
      const props: Record<string, string> = {};
      for (let i = 0; i < cs.length; i++) {
        const name = cs[i];
        if (!name.startsWith("--")) props[name] = cs.getPropertyValue(name);
      }
      out[el.id || el.tagName] = props;
    }
    return out;
  });
}

test("serves the default ui.css as CSS", async ({ request }) => {
  const res = await request.get("/ui.css");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/css");
  const css = await res.text();
  expect(css).toContain("--ui-primary: #4f46e5;");
  expect(css).toContain(".md\\:ui-btn-lg {");
  // The links in the file's header work.
  for (const path of ["/components", "/theme-builder"]) expect((await request.get(path)).status()).toBe(200);
});

test("adding ui.css changes nothing on an existing Bootstrap page, in light and dark", async ({ page, baseURL }) => {
  // Bootstrap's own transitions would still be running when we measure; stop them on both pages.
  const still = "<style>*, *::before, *::after { transition: none !important; animation: none !important; }</style>";
  for (const html of ["", ' data-bs-theme="dark"']) {
    await page.setContent(doc(baseURL!, false, still + BOOTSTRAP_PAGE, html));
    const before = await computed(page);
    await page.setContent(doc(baseURL!, true, still + BOOTSTRAP_PAGE, html));
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ui-primary").trim())).toBe("#4f46e5");
    const after = await computed(page);
    expect(Object.keys(before).length).toBeGreaterThan(15);
    expect(after).toEqual(before);
  }
});

test("components follow Bootstrap's dark switch, not the device setting", async ({ page, baseURL }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setContent(
    doc(
      baseURL!,
      true,
      `<div class="ui-card" id="light">Light page<span class="ui-badge" id="lbadge">New</span></div>
       <div data-bs-theme="dark" class="p-3"><div class="ui-card" id="dark">Dark section<span class="ui-badge" id="badge">New</span></div></div>`,
    ),
  );
  const bg = (id: string) => page.locator(`#${id}`).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await bg("light")).toBe("rgb(255, 255, 255)");
  expect(await bg("dark")).toBe("rgb(24, 24, 27)");
  // Soft badge text switches to a light shade inside the dark section.
  const color = (id: string) => page.locator(`#${id}`).evaluate((el) => getComputedStyle(el).color);
  expect(await color("badge")).not.toBe(await color("lbadge"));
});

test("link buttons keep their own colour and no underline, also on hover", async ({ page, baseURL }) => {
  await page.setContent(
    doc(baseURL!, true, `<p class="p-4"><a href="#" class="ui-btn" id="solid">Save</a> <a href="#" class="ui-btn ui-btn-ghost" id="ghost">Cancel</a></p>`),
  );
  const style = (id: string) => page.locator(`#${id}`).evaluate((el) => ({ color: getComputedStyle(el).color, line: getComputedStyle(el).textDecorationLine }));
  // Colours fade over --ui-fast, so wait for them to settle.
  await expect.poll(() => style("solid")).toEqual({ color: "rgb(255, 255, 255)", line: "none" });
  await page.locator("#solid").hover();
  await expect.poll(() => style("solid")).toEqual({ color: "rgb(255, 255, 255)", line: "none" });
  await page.locator("#ghost").hover();
  await expect.poll(() => style("ghost")).toEqual({ color: "rgb(24, 24, 27)", line: "none" });
});

test("keyboard focus shows the ring; md: sizes switch at the md width", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.setContent(doc(baseURL!, true, `<div class="p-4"><button type="button" class="ui-btn ui-btn-sm md:ui-btn-lg" id="b">New order</button></div>`));
  const box = () => page.locator("#b").evaluate((el) => el.getBoundingClientRect().height);
  expect(await box()).toBe(32);
  await page.setViewportSize({ width: 1000, height: 800 });
  expect(await box()).toBe(46);
  await page.keyboard.press("Tab");
  // Ring = a 2px gap in the background colour, then 2px of brand colour (4px out in total).
  await expect.poll(() => page.locator("#b").evaluate((el) => getComputedStyle(el).boxShadow)).toMatch(/0px 0px 0px 2px.*0px 0px 0px 4px/);
});
