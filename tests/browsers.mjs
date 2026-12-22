import { chromium, firefox, webkit } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync("test-results", { recursive: true });
for (const [name, device, options] of [
  ["edge", chromium, { channel: "msedge" }],
  ["firefox", firefox, {}],
  ["webkit", webkit, {}],
]) {
  let b;
  try {
    b = await device.launch(options);
    const page = await b.newPage({ viewport: { width: 1024, height: 760 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 120));
    });
    await page.goto(process.env.BASE_URL || "http://127.0.0.1:3100/", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await page
      .getByRole("button", { name: "Enter muted" })
      .click({ timeout: 55000 });
    await page
      .locator("[data-ready=true],.mode")
      .first()
      .waitFor({ timeout: 55000 });
    const backend = await page
      .locator(".stage")
      .getAttribute("data-backend", { timeout: 1200 })
      .catch(() => null);
    if (backend) {
      await page.locator(".contact").click();
      await page.locator(".mail").waitFor({ timeout: 18000 });
    } else await page.locator(".reader a[href^=mailto]").first().waitFor();
    console.log(
      name,
      b.version(),
      backend || "HTML fallback",
      errors.slice(0, 3),
    );
    if (errors.length && backend) process.exitCode = 1;
  } catch (e) {
    console.error(name, e.message.slice(0, 340));
    process.exitCode = 1;
  } finally {
    await b?.close();
  }
}
