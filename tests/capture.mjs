import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync("test-results", { recursive: true });
const b = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const mobile = process.argv.includes("mobile");
  const page = await b.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1344, height: 800 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()))
      console.log(m.type(), m.text().slice(0, 650));
  });
  page.on("pageerror", (e) => console.log(e.stack?.slice(0, 650)));
  const ts = Date.now();
  await page.goto(process.env.URL || "http://127.0.0.1:3100/?webgl", {
    timeout: 120000,
    waitUntil: "domcontentloaded",
  });
  await page
    .getByRole("button", { name: "Enter muted" })
    .click({ timeout: 65000 });
  await page
    .locator("[data-ready=true],.mode")
    .first()
    .waitFor({ timeout: 65000 })
    .catch(() => {});
  console.log(
    "boot",
    Date.now() - ts,
    await page
      .locator(".stage")
      .getAttribute("data-backend", { timeout: 2000 })
      .catch(() => null),
  );
  for (const value of process.argv.slice(2).filter((x) => x !== "mobile")) {
    const p = Number(value);
    if (p !== 0)
      await page.evaluate(
        (t) =>
          window.scrollTo(
            0,
            (document.documentElement.scrollHeight - innerHeight) * t,
          ),
        p / 1.3,
      );
    await page.waitForTimeout(1900);
    console.log(value, (await page.locator("body").innerText()).slice(0, 100));
    await page.screenshot({
      path: "test-results/" + (mobile ? "m" : "d") + value + ".jpg",
      quality: 91,
      timeout: 20000,
    });
  }
} finally {
  await b.close();
}
