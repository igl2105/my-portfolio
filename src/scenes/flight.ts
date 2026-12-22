import { mix, smooth } from "../engine/tools";
import type { Tail, Wing } from "../geometry/bird";

// The eagle's line through the last chapter, measured from the camera rail:
// right, up, ahead. It overtakes on the left in a long right-hand bank, drops
// across the sun, pulls up into a climbing left turn and rolls out on station.
export const station = [2.8, 1.1, 12.4];
const course = [
  [-6.3, -0.5, 0],
  [-5, -0.7, 4.6],
  [-1.6, -1.2, 9],
  [3, -2, 12.6],
  [6.6, -2.2, 14.4],
  [7.3, -0.6, 14.6],
  [5.5, 1, 14.2],
  [2.9, 1.9, 13.6],
  [1.1, 2.1, 13.1],
  [0.9, 1.8, 12.7],
  [1.6, 1.4, 12.5],
  [2.5, 1.2, 12.4],
  station,
];
const gap = 0.7;
// Airspeed while holding station, and the gravity that sets the bank angle.
const cruise = 6,
  weight = 5.2;

// A uniform cubic B-spline has continuous acceleration, so the bank that is
// derived from it never snaps.
function spline(t: number, k: number) {
  const u = Math.max(0, t) / gap,
    i = Math.floor(u),
    f = u - i;
  const c = (n: number) =>
    course[Math.max(0, Math.min(course.length - 1, n))][k];
  return (
    ((1 - f) ** 3 * c(i - 1) +
      (3 * f ** 3 - 6 * f * f + 4) * c(i) +
      (-3 * f ** 3 + 3 * f * f + 3 * f + 1) * c(i + 1) +
      f ** 3 * c(i + 2)) /
    6
  );
}
// On station it wanders slowly, leaning one way and then the other.
const settle = (t: number) => smooth(6.1, 9.8, t);
const sway = (t: number) => 0.46 * (t - 6.3);
export function position(t: number, k: number) {
  const s = settle(t),
    a = sway(t);
  const wander = [
    0.46 * Math.sin(a),
    0.2 * Math.sin(1.55 * a + 0.8),
    0.7 * Math.sin(0.72 * a),
  ];
  return spline(t, k) + s * wander[k];
}
function motion(t: number) {
  // A wide difference also smooths the corners between control points.
  const h = 0.24;
  const d = [0, 1, 2].map((k) => {
    const a = position(t - h, k),
      b = position(t, k),
      c = position(t + h, k);
    return { v: (c - a) / (2 * h), a: (c - 2 * b + a) / (h * h) };
  });
  const vx = d[0].v,
    vz = d[2].v + cruise,
    ground = Math.hypot(vx, vz);
  const turn = (d[0].a * vz - d[2].a * vx) / ground;
  return {
    heading: Math.atan2(vx, vz),
    climb: Math.atan2(d[1].v, ground),
    bank: Math.atan(turn / weight) - 0.15 * settle(t) * Math.sin(sway(t)),
    load: Math.hypot(turn, weight + d[1].a) / weight,
  };
}

// Hard beats drive the climb. After that a few easy strokes hold the glide.
export function effort(t: number) {
  const lazy = Math.max(0, t - 11.3) % 9.5;
  return Math.max(
    0.5 * (1 - smooth(0, 0.35, t)),
    smooth(2.05, 2.65, t) * (1 - smooth(4.3, 6.3, t)),
    0.44 * smooth(0, 0.9, lazy) * (1 - smooth(2.5, 3.9, lazy)),
  );
}
export type Pose = ReturnType<typeof flight>;
export function flight(t: number) {
  // Birds roll first and turn second.
  const now = motion(t + 0.1),
    roll = (motion(t + 0.2).bank - motion(t).bank) / 0.2;
  const power = effort(t),
    tuck = smooth(-0.2, 0.3, t) * (1 - smooth(1, 2.05, t)),
    pull = Math.min(1.2, Math.max(0, now.load - 1)),
    phase = 2 * Math.PI * 1.22 * (t - 2.32);
  // Height within the stroke, and how hard the wing is pushing down.
  const high = Math.cos(phase),
    push = Math.sin(phase),
    down = Math.max(0, push),
    up = Math.max(0, -push);
  const beat = 0.64 * power;
  const wing = (side: number): Wing => {
    const inside = Math.max(0, side * (0.16 * roll + 0.14 * now.bank));
    return {
      lift: 0.11 + 0.1 * pull + beat * (high + 0.1) - 0.1 * tuck,
      drop: -0.03 + 0.4 * beat * push - 0.16 * tuck,
      fold: Math.min(
        0.9,
        0.03 + 0.56 * tuck + 0.36 * power * up ** 1.3 + Math.min(0.3, inside),
      ),
      sweep: 0.05 - 0.2 * tuck - 0.3 * beat * high,
      twist: 0.02 - 0.46 * beat * push,
      flex: 0.19 + 0.14 * pull + 0.46 * beat * down - 0.16 * beat * up,
      slot: 0.5 * power * up,
    };
  };
  const tail: Tail = {
    fan: mix(0.27, 0.12, tuck) + 0.22 * Math.min(1, pull + 0.4 * power),
    pitch: 0.1 * pull - 0.08 * beat * push,
    roll: 0.22 * now.bank + 0.2 * roll,
  };
  return {
    heading: now.heading,
    bank: now.bank,
    // It hangs slightly nose-up in the glide, which shows its back.
    climb:
      now.climb +
      mix(0.27, 0.05, tuck) +
      0.24 * smooth(3.9, 6.8, t) +
      0.05 * beat * push,
    heave: -0.15 * beat * push,
    roll,
    tuck,
    power,
    left: wing(-1),
    right: wing(1),
    tail,
  };
}
