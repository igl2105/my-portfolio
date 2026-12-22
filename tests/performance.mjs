import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync("test-results", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const mobile of process.argv.includes("mobile")
    ? [true]
    : [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    page.on("pageerror", (e) => console.error(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(0, 180));
    });
    await page.goto(process.env.BASE_URL || "http://127.0.0.1:3200/", {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByRole("button", { name: "Enter muted" })
      .click({ timeout: 55000 });
    await page.locator("[data-ready=true]").waitFor({ timeout: 55000 });
    const base = await page.evaluate(() => {
      const resources = [
        ...performance.getEntriesByType("navigation"),
        ...performance.getEntriesByType("resource"),
      ];
      return {
        ms: Math.round(performance.now()),
        bytes: resources.reduce((a, b) => a + b.encodedBodySize, 0),
        backend: document.querySelector(".stage").dataset.backend,
      };
    });
    await page.waitForTimeout(1000);
    const label = mobile ? "portrait" : "desktop";
    await page.screenshot({
      path: "test-results/" + label + ".jpg",
      quality: 95,
    });
    const result = await page.evaluate(async () => {
      const moves = [];
      for (const back of [false, true]) {
        const frames = [];
        const stalls = [];
        const start = performance.now();
        let last = start;
        const length = document.documentElement.scrollHeight - innerHeight;
        while (last - start < 12500) {
          const now = await new Promise(requestAnimationFrame);
          const t = Math.min(1, (now - start) / 12500);
          scrollTo(0, (back ? 1 - t : t) * length);
          frames.push(now - last);
          if (now - last > 50)
            stalls.push([
              +(back ? 1 - t : t).toFixed(3),
              Math.round(now - last),
            ]);
          last = now;
        }
        frames.sort((a, b) => a - b);
        moves.push({
          back,
          fps: Math.round((frames.length * 1000) / (last - start)),
          p95ms: +frames[Math.floor(frames.length * 0.95)].toFixed(2),
          above50: frames.filter((n) => n > 50).length,
          stalls: JSON.stringify(stalls.slice(0, 16)),
          maxMs: Math.round(frames.at(-1)),
          heapMB: Math.round(performance.memory.usedJSHeapSize / 1e6),
        });
      }
      return moves;
    });
    console.log(label, base, result);
    await page.close();
  }
} finally {
  await browser.close();
}
