import { expect, test } from "@playwright/test";

test("WebGL context restoration leaves a usable journey", async ({ page }) => {
  await page.goto("/?webgl", { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Enter muted" })
    .click({ timeout: 55000 });
  await expect(page.locator('[data-ready="true"]')).toHaveCount(1, {
    timeout: 55000,
  });
  const restored = await page.evaluate(async () => {
    const canvas = document.querySelector("canvas")!;
    const gl = canvas.getContext("webgl2")!;
    const extension = gl.getExtension("WEBGL_lose_context");
    if (!extension) return null;
    return new Promise<boolean>((resolve) => {
      const timeout = setTimeout(() => resolve(false), 7000);
      canvas.addEventListener(
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          setTimeout(() => extension.restoreContext(), 400);
        },
        { once: true },
      );
      canvas.addEventListener(
        "webglcontextrestored",
        () => {
          clearTimeout(timeout);
          resolve(true);
        },
        { once: true },
      );
      extension.loseContext();
    });
  });
  test.skip(
    restored === null,
    "The browser does not expose the loss simulation extension",
  );
  expect(restored).toBeTruthy();
  await page.locator(".rail button").nth(3).click();
  await expect(page.locator("main h2")).toHaveText("RevFlow");
  await expect(page.locator(".stage canvas")).toHaveCount(1);
});

test("reading view works independently of JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator(".reader")).toBeVisible();
  await expect(page.locator(".reader a[href^=mailto]").first()).toBeVisible();
  await expect(page.locator(".reader section")).toHaveCount(8);
  await page.close();
});
