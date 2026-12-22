import { Quaternion } from "@babylonjs/core/Maths/math.vector";
import { Matrix, V, Vector3, clamp } from "../engine/tools";

// The whole attack on one clock in milliseconds. Below zero the visitor's
// scroll raises the sword to his left shoulder. From zero the strike runs on
// its own time as one unbroken cut: a low step, the blade down his open side,
// level through the cube, then up and over to his right shoulder.
//
// It follows how trained swordsmen move. Each move is a single swell of speed
// from rest to rest. The feet and hips start it, the chest follows, and the
// blade comes through last, fastest as it meets the cube. The chest turns to
// face the target and the hands stay in front of it, which is what lets both
// wrists stay straight on the hilt.
//
// Everything here is a pure function of the clock, so the blade trail and the
// cloak can look up where he was a moment ago.
export const windup = 900,
  impact = 620,
  split = 1130,
  finish = 2700;

// The cube and the plane the sword takes through it. The seam runs almost
// level through the lettering and straight back through the depth.
export const cube = { x: -3.165, y: 1.36, z: -1.22, r: 0.902, d: 0.771 };
export const slope = 0.1,
  sink = -0.08;
export const seam = (x: number) => cube.y + sink + slope * (x - cube.x);

// The shape of every move. Speed, acceleration and jerk are all zero at both
// ends, so nothing starts or stops with a knock.
const glide = (from: number, to: number, t: number) => {
  const u = clamp((t - from) / (to - from));
  return u ** 4 * (35 + u * (-84 + u * (70 - 20 * u)));
};
// Start, end and where the move arrives. Moves may overlap. Each one only adds
// its own change, so a joint can flow into the next without stopping.
type Move = readonly number[];
function track(rest: readonly number[], ...moves: Move[]) {
  const steps = moves.map(([from, to, ...target], i) => ({
    from,
    to,
    change: target.map((v, k) => v - (i ? moves[i - 1][k + 2] : rest[k])),
  }));
  return (t: number) => {
    const out = [...rest];
    for (const { from, to, change } of steps) {
      if (t <= from) continue;
      const g = glide(from, to, t);
      for (let k = 0; k < out.length; k++) out[k] += change[k] * g;
    }
    return out;
  };
}

// Where the hips are, then how they turn: yaw, pitch and roll. Positive yaw
// faces the cube and negative pitch leans forward.
const drop = track(
  [1.72, 2.4, 1.1],
  [-840, -30, 1.86, 2.06, 1.22],
  [20, 720, 0.72, 1.62, 0.04],
  [1700, 2520, 0.44, 2.34, 0],
);
const turn = track(
  [0.68, -0.06, 0.02],
  [-820, -20, -0.28, -0.12, -0.05],
  [150, 730, 1.06, -0.18, -0.02],
  [1700, 2540, 0.38, -0.05, 0.04],
);
// The chest starts after the hips and passes them on the way out.
const chest = track(
  [0.89, -0.12, 0.03],
  [-780, -10, -0.5, -0.1, -0.06],
  [225, 795, 1.45, -0.24, -0.04],
  [1680, 2540, 0.62, -0.13, 0.07],
);
// Where the visor points. He never takes his eyes off the cube.
const gaze = track(
  [0.5, -0.14],
  [-820, -40, 0.5, -0.14],
  [120, 700, 1.02, -0.32],
  [900, 1600, 0.86, -0.24],
  [1700, 2500, 0.62, -0.18],
);
// Feet: x, z and yaw, then the height of the sole, then pitch about the ball.
const lead = [
  track(
    [0.86, 0.46, 0.95],
    [-560, -130, 1.24, 0.74, 0.74],
    [120, 545, -0.84, -0.66, 1.02],
    [560, 900, -0.94, -0.7, 1],
    [1880, 2300, -0.86, -0.6, 0.86],
  ),
  track(
    [0],
    [-560, -340, 0.11],
    [-360, -140, 0],
    [120, 350, 0.25],
    [320, 545, 0],
    [1880, 2100, 0.1],
    [2080, 2300, 0],
  ),
  track([0], [100, 300, -0.26], [300, 470, 0.1], [470, 610, 0]),
];
const drive = [
  track(
    [2.56, 1.58, -0.28],
    [360, 800, 1.72, 0.84, -0.5],
    [2080, 2480, 1.46, 0.6, -0.4],
  ),
  track(
    [0],
    [420, 610, 0.05],
    [610, 800, 0],
    [2080, 2290, 0.08],
    [2270, 2480, 0],
  ),
  track([0], [150, 480, -0.7], [560, 900, 0]),
];
const foot = ([place, rise, pitch]: typeof lead, t: number) => [
  ...place(t),
  ...rise(t),
  ...pitch(t),
];

// The middle of the grip as the chest sees it, so he always holds the sword in
// front of himself: at the belly on guard, off the left shoulder, long and low
// through the cut, and beside the right shoulder at the end.
const across = track(
  [0.01],
  [-800, -20, 0.25],
  [200, 660, -0.4],
  [600, 1000, -0.2],
  [1700, 2480, -0.26],
);
const height = track(
  [0.12],
  [-840, -20, 1],
  [170, 630, 0.6],
  [610, 1000, 1.4],
  [1700, 2460, -0.02],
);
const extent = track(
  [-1.2],
  [-820, -20, -1.05],
  [190, 580, -1.75],
  [620, 1000, -1.05],
  [1700, 2300, -1.26],
);
// Which way each elbow points from the line between shoulder and hand, as the
// chest sees it. They lift and open at the shoulder and fall back as he cuts.
const elbowR = track(
  [-0.42, -1.1, -0.38],
  [-800, -20, -1.08, -0.07, 0.9],
  [180, 560, -0.01, -0.4, -1.01],
  [500, 800, -0.24, -0.59, -1.05],
  [700, 1000, -0.72, -0.68, -0.99],
  [1700, 2400, -0.32, -0.48, -0.87],
);
const elbowL = track(
  [0.91, -0.35, 0.35],
  [-800, -20, 0.52, -1.1, -0.23],
  [180, 560, 0.83, 0.77, 0.9],
  [500, 800, 0.37, 0.48, 0.78],
  [700, 1000, 0.85, -1.08, 0.14],
  [1700, 2400, 0.8, -0.8, 0.9],
);
export const elbows = (ms: number) => [elbowR(ms), elbowL(ms)];
export const waist = 0.2;
// Hips and chest as frames. The chest turns about the belt.
export function posture(h: readonly number[], c: readonly number[]) {
  const pelvis = Matrix.Compose(
      Vector3.One(),
      Quaternion.RotationYawPitchRoll(h[3], h[4], h[5]),
      V(h[0], h[1], h[2]),
    ),
    ribs = Matrix.Compose(
      Vector3.One(),
      Quaternion.RotationYawPitchRoll(c[0], c[1], c[2]),
      Vector3.Zero(),
    ),
    pivot = V(0, waist, 0);
  ribs.setTranslation(
    Vector3.TransformCoordinates(pivot, pelvis).subtract(
      Vector3.TransformCoordinates(pivot, ribs),
    ),
  );
  return { pelvis, ribs };
}

// The path of the cut. The bearing runs once round him: zero lies along the
// seam through the cube, negative in front of him and positive behind. The
// rise over the plane of the seam is zero for as long as the steel is inside.
const run = Math.hypot(1, slope),
  start = -215,
  end = 112;
function sweep(bearing: number) {
  const a = (bearing * Math.PI) / 180,
    rise =
      (Math.PI / 180) *
      (58 * (1 - glide(start, -64, bearing)) + 60 * glide(8, 92, bearing));
  const flat = -Math.cos(a) * Math.cos(rise),
    up = Math.sin(rise);
  return V(
    (flat - slope * up) / run,
    (slope * flat + up) / run,
    Math.sin(a) * Math.cos(rise),
  );
}
// Distance covered along that path, so the blade itself has one clean swell of
// speed. The timing is set so the cube is met at the moment of impact.
const marks = 1380,
  covered = [0];
for (let i = 1; i <= marks; i++) {
  const at = (k: number) => sweep(start + ((end - start) * k) / marks);
  covered.push(covered[i - 1] + Vector3.Distance(at(i), at(i - 1)));
}
const whole = covered[marks],
  // The blade points at the heart of the cube a little before the seam.
  met = covered[Math.round((marks * (-17 - start)) / (end - start))] / whole;
const loosed = 205;
let share = 0;
while (glide(0, 1, share) < met) share += 0.0005;
const landed = loosed + (impact - loosed) / share;
function bearing(ms: number) {
  const target = whole * glide(loosed, landed, ms);
  let low = 0,
    high = marks;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (covered[middle] > target) high = middle;
    else low = middle;
  }
  const part = (target - covered[low]) / (covered[high] - covered[low]);
  return start + ((end - start) * (low + part)) / marks;
}
// Before and after the cut the sword simply tips over his head, forwards or
// back, in the upright plane it is already standing in.
const arc = (heading: number, tilt: number) =>
  V(
    -Math.cos(heading) * Math.sin(tilt),
    Math.cos(tilt),
    -Math.sin(heading) * Math.sin(tilt),
  );
const stand = (aim: Vector3) =>
  [Math.atan2(aim.z, aim.x), -Math.acos(aim.y)] as const;
const raise = track([0.48, 1.95], [-860, -10, ...stand(sweep(start))]),
  lower = track(stand(sweep(end)), [1700, 2480, 0.93, 2.16]);
const along = (path: (x: number) => Vector3, x: number, step: number) =>
  path(x + step)
    .subtractInPlace(path(x - step))
    .normalize();
// The part of a direction that stands square to the blade.
const square = (v: Vector3, aim: Vector3) =>
  v.subtract(aim.scale(Vector3.Dot(v, aim))).normalize();
const release = track([0], [1800, 2380, 1]);

export type Blade = { at: Vector3; aim: Vector3; edge: Vector3 };
export function blade(ms: number): Blade {
  const { ribs } = posture([...drop(ms), ...turn(ms)], chest(ms));
  const at = Vector3.TransformCoordinates(
    V(across(ms)[0], height(ms)[0], extent(ms)[0]),
    ribs,
  );
  // Settle onto the seam just before contact and leave it once through.
  const level =
    glide(impact - 230, impact - 70, ms) - glide(impact + 45, impact + 230, ms);
  at.y += (seam(at.x) - at.y) * level;
  const turned = bearing(ms),
    aim =
      ms < 0
        ? arc(...(raise(ms) as [number, number]))
        : ms > 1700
          ? arc(...(lower(ms) as [number, number]))
          : sweep(turned);
  // The edge leads the blade through the whole cut. As the sword rises again
  // it turns over in his hands, so he finishes with the edge to the front.
  const [heading, tilt] = ms < impact ? raise(ms) : lower(ms),
    upright = square(
      along((x) => arc(heading, x), tilt, 0.01),
      aim,
    ),
    leading = square(along(sweep, turned, 0.5), aim),
    side = Vector3.Cross(aim, leading);
  const apart = Math.atan2(
      Vector3.Dot(side, upright),
      Vector3.Dot(leading, upright),
    ),
    roll = apart * (1 - glide(60, 430, ms) + glide(646, 840, ms));
  const edge = leading
    .scale(Math.cos(roll))
    .addInPlace(side.scale(Math.sin(roll)));
  return { at, aim, edge };
}
// The cloak only needs to know where the shoulders were.
export const trunk = (ms: number) => ({
  hips: [...drop(ms), ...turn(ms)],
  chest: chest(ms),
});
export const body = (ms: number) => ({
  ...trunk(ms),
  gaze: gaze(ms),
  feet: [foot(lead, ms), foot(drive, ms)],
  release: release(ms)[0],
});
