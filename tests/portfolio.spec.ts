import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { settings, decodeTracks } from "../src/audio/timeline";
import { chapters, routeLength } from "../src/data/content";
import { track } from "../src/engine/camera";
import { annulus, diskHeight, horizon } from "../src/scenes/orbit";
import { follow } from "../src/scroll/controller";

async function ready(page: Page, url = "/") {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (
      e.type() === "error" ||
      /GPUValidationError|WebGL: INVALID_OPERATION/.test(e.text())
    )
      errors.push(e.text().slice(0, 240));
  });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const muted = page.getByRole("button", { name: "Enter muted" });
  await expect(muted).toBeEnabled({ timeout: 55000 });
  await muted.click();
  await expect(page.locator("[data-ready=true]")).toHaveCount(1, {
    timeout: 55000,
  });
  return errors;
}
const scroll = async (page: Page, p: number) =>
  page.evaluate(
    (t) =>
      window.scrollTo(
        0,
        (document.documentElement.scrollHeight - innerHeight) * t,
      ),
    p / routeLength,
  );
test("missing soundtrack is rejected before decoding", async ({ baseURL }) => {
  const url = new URL("/audio/missing-track.mp3", baseURL).href;
  await expect(
    decodeTracks(
      [{ url }],
      async () => {
        throw Error("Unexpected decode");
      },
      new AbortController().signal,
    ),
  ).rejects.toThrow("Audio unavailable");
});
test("Sattva finishes, floor plan and services are interactive", async ({
  page,
}) => {
  const errors = await ready(page);
  await expect(page.locator(".rail button")).toHaveCount(8);
  await page.locator(".rail button").nth(4).click();
  await expect(page.locator("main h2")).toHaveText("Sattva Homes");
  await page.getByRole("button", { name: "Terracotta" }).click();
  await expect(
    page.getByRole("button", { name: "Terracotta" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "test-results/terracotta.jpg", quality: 93 });
  await page.getByRole("button", { name: "Floor plan", exact: true }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "test-results/plan.jpg", quality: 93 });
  await page.getByRole("button", { name: "Rotate", exact: true }).click();
  await page
    .getByRole("button", { name: "Show exterior", exact: true })
    .click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: "test-results/reverse.jpg", quality: 93 });
  await page.locator(".rail button").nth(5).click();
  await expect(page.locator("main h2")).toHaveText("Services");
  await expect(page.locator("main p")).toContainText("ThreeDot");
  await page.getByRole("button", { name: "Local AI & vision" }).click();
  await expect(page.locator("main p")).toContainText("own hardware");
  await page.getByRole("button", { name: "Current work", exact: true }).click();
  await expect(page.locator("main p")).toContainText("ThreeDot");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".mail")).toBeVisible();
  await expect(page.locator(".stage")).toHaveAttribute(
    "data-flight",
    "waiting",
  );
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("main h2")).toHaveText("Shipped");
  await expect(page.locator(".stage")).toHaveAttribute(
    "data-flight",
    "airborne",
  );
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".stage")).toHaveAttribute(
    "data-flight",
    "waiting",
  );
  await page.locator(".brand").click();
  await expect(page.locator("main h1")).toBeVisible();
  expect(errors).toEqual([]);
});
test("damping follows the same reversible curve across refresh rates", () => {
  for (const hz of [30, 60, 120]) {
    let p = 0;
    for (let n = 0; n < hz; n++) p = follow(p, 1, 1 / hz);
    expect(p).toBeCloseTo(1 - Math.exp(-2.6), 8);
    const peak = p;
    for (let n = 0; n < hz; n++) p = follow(p, 0, 1 / hz);
    expect(p).toBeCloseTo(peak * Math.exp(-2.6), 8);
  }
});
test("chapter anchors, camera continuity and reversible mix", () => {
  for (let c = 0; c < chapters.length; c++) {
    const [cutoff] = settings(chapters[c].stop);
    expect(cutoff).toBeCloseTo(
      [350, 1500, 5000, 18000, 12000, 5000, 1500, 350][c],
    );
  }
  expect(settings(1)).toEqual(settings(0));
  const peak = chapters[3].stop;
  let previous = settings(peak);
  for (let n = 1; n <= 100; n++) {
    const next = settings(peak + ((1 - peak) * n) / 100);
    expect(next[0]).toBeLessThanOrEqual(previous[0]);
    expect(next[1]).toBeLessThanOrEqual(previous[1] + 1e-9);
    expect(next[2]).toBeGreaterThanOrEqual(previous[2]);
    previous = next;
  }
  let worst = 0;
  let minAdvance = 0;
  for (let n = 0; n < 5000 * routeLength; n++) {
    const a = n / 5000,
      b = (n + 1) / 5000;
    for (let i = 1; i <= 8; i++)
      worst = Math.max(worst, Math.abs(track(a, i) - track(b, i)));
    minAdvance = Math.min(minAdvance, track(b, 3) - track(a, 3));
  }
  expect(minAdvance).toBeGreaterThanOrEqual(0);
  expect(worst).toBeLessThan(0.12);
});
test("desktop journey, projects, sound, controls and restart", async ({
  page,
}) => {
  const errors = await ready(page);
  const info = await page.evaluate(async () => {
    const resources = performance.getEntriesByType(
      "resource",
    ) as PerformanceResourceTiming[];
    const elapsed = performance.now(),
      start = performance.now();
    let frames = 0;
    while (performance.now() - start < 2700) {
      await new Promise(requestAnimationFrame);
      frames++;
    }
    return {
      backend: document.querySelector<HTMLElement>(".stage")?.dataset.backend,
      elapsed: Math.round(elapsed),
      bytes: resources.reduce((n, r) => n + r.encodedBodySize, 0),
      fps: Math.round((1000 * frames) / (performance.now() - start)),
    };
  });
  console.log("Desktop", info);
  await expect(page.locator(".sound")).toHaveText("Sound off");
  await page.locator(".sound").click();
  await expect(page.locator(".sound")).toHaveText("Sound on");
  await page.getByLabel("Volume").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByLabel("Volume")).toHaveValue("0.71");
  await page.locator(".explore").click();
  await expect(page.locator("main h2")).toHaveText("One person");
  await page.getByRole("button", { name: "Index", exact: true }).click();
  await page.locator("dialog .toc button").nth(3).click();
  await expect(page.locator("main h2")).toHaveText("RevFlow");
  await page.getByRole("button", { name: "View project" }).click();
  await expect(page.locator("dialog")).toBeVisible();
  await expect(page.locator("dialog .diagram")).toHaveCSS(
    "background-image",
    /revflow\.webp/,
  );
  await expect(page.locator("dialog figcaption")).toContainText(
    "Illustrative hotel data",
  );
  await expect(
    page.getByRole("img", { name: /RevFlow recommends ₹5,800/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(page.locator("main h2")).toHaveText("Finance & Voice Agents");
  await page.getByRole("button", { name: "View project" }).click();
  await expect(page.locator("dialog .diagram")).toHaveCSS(
    "background-image",
    /agents\.svg/,
  );
  await expect(page.locator("dialog")).toContainText(
    "a human approves the draft",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(page.locator("main h2")).toHaveText("Edge Vision Monitor");
  await page.getByRole("button", { name: "View project" }).click();
  await expect(page.locator("dialog figcaption")).toContainText(
    "Simulated luggage theft",
  );
  await expect(page.locator("dialog .diagram")).toHaveCSS(
    "background-image",
    /vision\.webp/,
  );
  await expect(
    page.getByRole("img", { name: /Staged hotel lobby/ }),
  ).toBeVisible();
  await expect(page.locator("dialog")).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "test-results/vision-detail.jpg",
    quality: 92,
  });
  await page.keyboard.press("Escape");
  await page.locator(".contact").click();
  await expect(page.locator(".mail")).toHaveAttribute(
    "href",
    "mailto:vatsalrvachhani46@gmail.com",
  );
  await page.getByRole("button", { name: "Next chapter" }).click();
  await expect(page.locator("main h2")).toHaveText("Shipped");
  await page.getByRole("button", { name: "Begin again" }).click();
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator(".sound")).toHaveText("Sound on");
  await page.locator(".sound").click();
  await expect(page.locator(".sound")).toHaveText("Sound off");
  expect(errors).toEqual([]);
});
test("the flight path crosses the bright part of the disk and clears the core", () => {
  let clearance = Infinity;
  const crossings: number[] = [];
  let previous = Infinity;
  for (let i = 3860; i <= 5280; i++) {
    const p = i / 10000;
    const x = track(p, 1) - horizon.x;
    const y = track(p, 2) - horizon.y;
    const z = track(p, 3) - horizon.z;
    const height = y - diskHeight(x, z);
    const radius = Math.hypot(x, z) / horizon.radius;
    // The path can cross the infinite plane again beyond the outer edge.
    if (
      previous > 0 &&
      height <= 0 &&
      radius >= annulus.inner &&
      radius <= annulus.outer
    )
      crossings.push(radius);
    previous = height;
    clearance = Math.min(clearance, Math.hypot(x, y, z));
  }
  expect(clearance).toBeGreaterThan(horizon.radius + 0.6);
  expect(crossings).toHaveLength(1);
  expect(crossings[0]).toBeGreaterThan(1.18);
  expect(crossings[0]).toBeLessThan(2.2);
});

test("Chapter 03 keeps the fire moving around a dark, steady center at rest", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1344, height: 800 });
  const errors = await ready(page);
  await scroll(page, 0.386);
  await expect(page.locator(".rail [aria-current]")).toHaveText(/03$/);
  // Let the camera settle, then sample the upper arc and the shadow below.
  await page.waitForTimeout(3000);
  const sample = async () =>
    sharp(await page.screenshot({ scale: "css" }))
      .extract({ left: 820, top: 70, width: 240, height: 240 })
      .extractChannel("red")
      .raw()
      .toBuffer();
  const a = await sample();
  await page.waitForTimeout(600);
  const b = await sample();
  const difference = (row: number) => {
    const start = row * 240;
    const end = start + 70 * 240;
    let sum = 0;
    for (let i = start; i < end; i++) sum += Math.abs(a[i] - b[i]);
    return sum / (end - start);
  };
  expect(difference(0)).toBeGreaterThan(7);
  expect(difference(170)).toBeLessThan(3);
  expect(errors).toEqual([]);
});

test("WebGL 2, resizing, fast forward and reverse scroll", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1080 });
  const errors = await ready(page, "/?webgl");
  await expect(page.locator(".stage")).toHaveAttribute(
    "data-backend",
    "WebGL2",
  );
  for (const p of [0.21, 0.386, 0.789, 0.528, 0.21, 0]) {
    await scroll(page, p);
    await expect(page.locator(".rail [aria-current]")).toHaveText(
      new RegExp(
        `0${p === 0 ? 1 : p === 0.21 ? 2 : p === 0.386 ? 3 : p === 0.789 ? 5 : 4}$`,
      ),
    );
  }
  await scroll(page, 0.386);
  await page.getByRole("button", { name: "Trace an invoice" }).click();
  await expect(page.locator("main p")).toContainText("read-only");
  await page.getByRole("button", { name: /01 .* Read only/ }).click();
  await expect(page.locator("main p")).toContainText("draft");
  await page.getByRole("button", { name: /02 .* Draft/ }).click();
  await expect(page.locator("main p")).toContainText("person must review");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".stage canvas")).toHaveCount(1);
  await expect(page.locator(".sound")).toBeVisible();
  expect(errors).toEqual([]);
});
test("touch viewport, chapter menu and HTML reading view", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = await ready(page);
  const rate = await page.evaluate(async () => {
    const start = performance.now();
    let count = 0;
    while (performance.now() - start < 2300) {
      await new Promise(requestAnimationFrame);
      count++;
    }
    return {
      backend: document.querySelector<HTMLElement>(".stage")?.dataset.backend,
      fps: Math.round((1000 * count) / (performance.now() - start)),
    };
  });
  console.log("Portrait", rate);
  await page.locator(".index").tap();
  await page.locator("dialog .toc button").nth(7).tap();
  await expect(page.locator("main h2")).toHaveText("Shipped");
  await page.locator(".index").tap();
  await page.getByRole("button", { name: "Reading view" }).tap();
  await expect(page.locator(".reader")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
  await page.close();
});
test("reduced motion, optional 3D and GPU failure", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".reader")).toBeHidden();
  await page.getByRole("button", { name: "Enter muted" }).click();
  await expect(page.locator(".reader")).toBeVisible();
  await expect(page.locator(".entry")).toHaveCount(3);
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "gpu", { value: undefined });
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?webgl");
  await page.getByRole("button", { name: "Enter muted" }).click();
  await expect(page.getByText(/3D unavailable/)).toBeVisible();
  await expect(page.locator(".reader")).toBeVisible();
});
