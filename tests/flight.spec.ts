import { expect, test } from "@playwright/test";
import { flight, position, station } from "../src/scenes/flight";

const tick = 1 / 60;
const degrees = (a: number) => (a * 180) / Math.PI;
const place = (t: number) => [0, 1, 2].map((k) => position(t, k));

test("the eagle rolls through its turns without a snap", () => {
  let before = flight(0);
  let attitude = 0,
    wings = 0,
    right = 0,
    left = 0,
    nearest = Infinity;
  for (let t = tick; t < 60; t += tick) {
    const now = flight(t);
    for (const k of ["heading", "bank", "climb", "heave"] as const)
      attitude = Math.max(attitude, Math.abs(now[k] - before[k]));
    for (const side of ["left", "right"] as const)
      for (const k of ["lift", "drop", "fold", "sweep", "twist"] as const)
        wings = Math.max(wings, Math.abs(now[side][k] - before[side][k]));
    right = Math.max(right, degrees(now.bank));
    left = Math.min(left, degrees(now.bank));
    nearest = Math.min(nearest, Math.hypot(...place(t)));
    before = now;
  }
  // The largest change between two frames, in radians.
  expect(attitude).toBeLessThan(0.06);
  expect(wings).toBeLessThan(0.09);
  // Banked into the opening right turn, then over into the climbing left one.
  expect(right).toBeGreaterThan(25);
  expect(left).toBeLessThan(-25);
  // Each wing reaches about 3.3 units, so this keeps them out of the lens.
  expect(nearest).toBeGreaterThan(4.5);
});
test("the eagle holds its station in a shallow glide", () => {
  let drift = 0,
    bank = 0;
  for (let t = 12; t < 180; t += 0.1) {
    place(t).forEach((n, k) => {
      drift = Math.max(drift, Math.abs(n - station[k]));
    });
    bank = Math.max(bank, Math.abs(degrees(flight(t).bank)));
  }
  expect(drift).toBeLessThan(0.75);
  expect(bank).toBeLessThan(16);
});
