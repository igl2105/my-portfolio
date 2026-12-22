import { test, expect } from "@playwright/test";
declare global {
  interface Window {
    audioCheck: {
      lp: BiquadFilterNode[];
      meters: AnalyserNode[];
      buffers: AudioBufferSourceNode[];
      contexts: AudioContext[];
    };
  }
}
test("music plays and responds to scrolling on one audio clock", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 160));
  });
  await page.addInitScript(() => {
    const probe = (window.audioCheck = {
      lp: [] as BiquadFilterNode[],
      meters: [] as AnalyserNode[],
      buffers: [] as AudioBufferSourceNode[],
      contexts: [] as AudioContext[],
    });
    const ac = window.AudioContext;
    window.AudioContext = class extends ac {
      constructor(options?: AudioContextOptions) {
        super(options);
        probe.contexts.push(this);
      }
      createBiquadFilter() {
        const f = super.createBiquadFilter();
        probe.lp.push(f);
        return f;
      }
      createAnalyser() {
        const a = super.createAnalyser();
        probe.meters.push(a);
        return a;
      }
      createBufferSource() {
        const b = super.createBufferSource();
        probe.buffers.push(b);
        return b;
      }
    };
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const enter = page.getByRole("button", { name: "Enter with sound" });
  await expect(enter).toBeEnabled({
    timeout: 55000,
  });
  await page.mouse.wheel(0, 1100);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(1200);
  await expect(page.locator(".loading")).toBeVisible();
  await expect(page.locator(".ui")).toHaveAttribute("inert", "");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => window.audioCheck.contexts.length)).toBe(0);
  await enter.click();
  await expect(page.locator(".sound")).toHaveText("Sound on");
  const sample = () =>
    page.evaluate(() => {
      const { lp, contexts, meters, buffers } = window.audioCheck;
      const spectrum = new Uint8Array(256);
      meters[0]?.getByteFrequencyData(spectrum);
      return {
        amplitude: Math.max(...spectrum),
        cutoff: lp.find((n) => n.type === "lowpass")?.frequency.value || 0,
        songs: buffers.filter((b) => b.buffer && b.buffer.duration > 10).length,
        length: buffers.find((b) => b.buffer && b.buffer.duration > 10)?.buffer
          ?.duration,
        at: contexts[0]?.currentTime,
        count: contexts.length,
      };
    });
  await expect.poll(async () => (await sample()).amplitude).toBeGreaterThan(0);
  const start = await sample();
  expect(start.cutoff).toBeLessThan(500);
  const expectTone = async (hz: number) => {
    await expect
      .poll(async () => Math.abs((await sample()).cutoff - hz))
      .toBeLessThan(hz * 0.03);
  };
  for (const [i, hz] of [1500, 5000, 18000].entries()) {
    await page
      .locator(".rail button")
      .nth(i + 1)
      .click();
    await expectTone(hz);
  }
  await page.locator(".rail button").nth(4).click();
  await expect(page.locator("main h2")).toHaveText("Sattva Homes");
  await expectTone(12000);
  await page.locator(".rail button").nth(5).click();
  await expect(page.locator("main h2")).toHaveText("Services");
  await expectTone(5000);
  await page.locator(".rail button").nth(6).click();
  await expectTone(1500);
  await page.locator(".rail button").nth(7).click();
  await expect(page.locator("main h2")).toHaveText("Shipped");
  await expectTone(350);
  expect((await sample()).amplitude).toBeGreaterThan(0);
  await page.locator(".rail button").nth(6).click();
  await expectTone(1500);
  await page.locator(".brand").click();
  await expect.poll(async () => (await sample()).cutoff).toBeLessThan(500);
  const end = await sample();
  expect(end.count).toBe(1);
  expect(end.songs).toBe(1);
  if (process.env.CHECK_RECORDING) {
    expect(end.length).toBeCloseTo(188.317, 2);
    expect(
      await page.evaluate(
        () =>
          performance
            .getEntriesByType("resource")
            .filter((item) => item.name.endsWith("/audio/score.mp3")).length,
      ),
    ).toBe(1);
  }
  expect(end.at).toBeGreaterThan(start.at);
  console.log("Audio sample", start, end);
  expect(errors).toEqual([]);
});

test("muted entry waits for opt-in and never substitutes another track", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/audio/score.mp3", async (route) => {
    requests++;
    if (requests === 1) await route.fulfill({ status: 404 });
    else await route.continue();
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Enter muted" })
    .click({ timeout: 55000 });
  await expect(page.locator(".sound")).toHaveText("Sound off");
  await expect(page.locator("main h1")).toBeVisible();
  expect(requests).toBe(0);
  await page.locator(".sound").click();
  await expect(page.locator(".sound")).toHaveText("Retry audio");
  await expect(page.locator(".sound")).toHaveAttribute("aria-pressed", "false");
  await page.locator(".sound").click();
  await expect(page.locator(".sound")).toHaveText("Sound on");
  expect(requests).toBe(2);
});
