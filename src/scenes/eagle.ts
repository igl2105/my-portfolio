import { PointLight } from "@babylonjs/core/Lights/pointLight";
import {
  C,
  V,
  group,
  place,
  matte,
  lit,
  smooth,
  mix,
  ball,
  surface,
  random,
  flare,
  type TransformNode,
  type Material,
  type Scene,
  type Texture,
  type Frame,
} from "../engine/tools";
import { track } from "../engine/camera";

// Sections along the spine: depth, elevation, half-width, half-height.
function loft(parent: TransformNode, m: Material, sections: number[][]) {
  const pos: number[] = [],
    idx: number[] = [],
    steps = 22;
  sections.forEach(([z, y, w, h], i) => {
    for (let j = 0; j < steps; j++) {
      const a = (j / steps) * Math.PI * 2;
      pos.push(w * Math.cos(a), y + h * Math.sin(a), z);
      const k = i * steps + j,
        l = i * steps + ((j + 1) % steps);
      if (i) idx.push(k - steps, k, l, l, l - steps, k - steps);
    }
  });
  return surface(parent, m.name, pos, idx, m);
}
type Plume = [number, number, number, number, number, number, number, number];
// A section is one draw call. Cambered vanes meet at the raised shaft.
function plumage(parent: TransformNode, feathers: Plume[], mat: Material) {
  const pos: number[] = [],
    idx: number[] = [],
    colors: number[] = [];
  const rand = random(711);
  for (const [x, y, z, dx, dy, dz, width, tone] of feathers) {
    const len = Math.hypot(dx, dz),
      shade = tone * (0.71 + 0.29 * rand()),
      base = pos.length / 3;
    for (let j = 0; j <= 14; j++) {
      const t = j / 14,
        r =
          width *
          (0.08 + 0.92 * Math.sin(Math.PI * t ** 1.3) ** 0.53) *
          (1 - 0.15 * t);
      const bend = Math.sin(t * Math.PI);
      for (const [i, k] of [-1, -0.07, 0, 0.07, 1].entries()) {
        const offset = k * r + 0.18 * width * bend;
        pos.push(
          x + t * dx + (offset * dz) / len,
          y + t * dy + 0.14 * bend * len + r * (0.19 - 0.39 * Math.abs(k)),
          z + t * dz - (offset * dx) / len,
        );
        const c =
          shade *
          (i === 2 ? 1.34 : i === 0 ? 0.39 : i === 4 ? 0.54 : 0.94) *
          (0.64 + 0.36 * t);
        colors.push(c * 0.91, c * 0.94, c, 1);
        const q = base + j * 5 + i;
        if (i && j) idx.push(q - 6, q - 1, q, q, q - 5, q - 6);
      }
    }
  }
  const mesh = surface(parent, "flight feathers", pos, idx, mat);
  mesh.setVerticesData("color", colors);
  mesh.hasVertexAlpha = false;
  return mesh;
}
export function eagle(s: Scene, tex: Texture) {
  const bird = group(s, "Aquila", 0, 0, 0);
  const dark = matte(s, "graphite", "#282931", 0.22),
    silver = matte(s, "crown", "#aaa9a6", 0.18),
    hook = matte(s, "hook", "#666564", 0.38);
  const ink = matte(s, "onyx", "#05060a", 0.12),
    iris = lit(s, "iris", "#ffac54");
  const vanes = matte(s, "silver graphite", "#aaa9ae", 0.27);
  for (const m of [dark, silver, hook, vanes]) {
    m.backFaceCulling = false;
    m.twoSidedLighting = true;
  }
  const wings = [-1, 1].map((sign) => {
    const shoulder = place(
      group(s, "shoulder", 0, 0, 0),
      bird,
      sign * 0.19,
      0.04,
      -0.13,
    );
    shoulder.scaling.x = sign;
    const wrist = place(
      group(s, "wrist", 0, 0, 0),
      shoulder,
      1.27,
      0.13,
      -0.16,
    );
    const secondary: Plume[] = [],
      primary: Plume[] = [];
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      secondary.push([
        t * 1.25,
        0.12 * t,
        -0.16 * t,
        0.13 + 0.55 * t,
        -0.16 + 0.11 * t,
        1.09 + 0.26 * Math.sin(t * 2.4),
        0.114,
        0.48,
      ]);
    }
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      primary.push([
        0.31 * t,
        -0.025 * t,
        0.03,
        0.52 + 1.54 * Math.sin(t * 1.59),
        -0.09 + 0.36 * t ** 3,
        1.25 - 1.5 * t + 0.08 * Math.sin(t * 3),
        0.16 - 0.044 * t,
        0.4 + 0.19 * t,
      ]);
    }
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 19; i++) {
        const u = i / 18,
          b = 0.13 * row;
        secondary.push([
          1.25 * u,
          0.12 * u + 0.037 * row,
          -0.16 * u - 0.04,
          0.14 + 0.29 * u,
          -0.058,
          0.86 - b * 1.9,
          0.098,
          0.35 + 0.07 * row,
        ]);
        primary.push([
          u * 0.61,
          0.042 * row - 0.02,
          -0.05,
          0.39 + u * 0.71 - b,
          -0.063 + 0.14 * u,
          (1 - u) * (0.9 - b) + 0.01,
          0.125,
          0.47 + 0.055 * row,
        ]);
      }
    plumage(shoulder, secondary, vanes);
    plumage(wrist, primary, vanes);
    const arm = ball(shoulder, dark, 0.64, 0.072, 0.12, 1.56, 0.21, 0.64);
    arm.rotation.z = 0.09;
    arm.rotation.y = 0.12;
    ball(wrist, dark, 0.27, 0.06, 0.155, 0.96, 0.15, 0.45).rotation.y = 0.12;
    return { shoulder, wrist };
  });
  const tail: Plume[] = [];
  for (let i = -7; i <= 7; i++)
    tail.push([
      i * 0.015,
      -0.02,
      0.42,
      i * 0.071,
      -0.085,
      1.18 - 0.0028 * i * i,
      0.105,
      0.7,
    ]);
  plumage(bird, tail, vanes);
  loft(bird, dark, [
    [-0.7, 0.06, 0.03, 0.03],
    [-0.53, 0.04, 0.216, 0.174],
    [-0.24, 0, 0.32, 0.29],
    [0.02, -0.025, 0.33, 0.285],
    [0.4, -0.036, 0.268, 0.21],
    [0.79, 0, 0.145, 0.107],
    [1, 0, 0.03, 0.03],
  ]);
  const neck = place(group(s, "gaze", 0, 0, 0), bird, 0, 0.052, -0.54);
  loft(neck, silver, [
    [-0.43, 0.034, 0.038, 0.05],
    [-0.38, 0.046, 0.138, 0.128],
    [-0.29, 0.055, 0.187, 0.164],
    [-0.16, 0.063, 0.209, 0.177],
    [0.012, 0.044, 0.205, 0.173],
    [0.24, 0.02, 0.235, 0.154],
  ]);
  loft(neck, hook, [
    [-0.615, -0.117, 0.004, 0.008],
    [-0.607, -0.065, 0.034, 0.055],
    [-0.578, -0.011, 0.064, 0.07],
    [-0.51, 0.013, 0.09, 0.085],
    [-0.405, 0.012, 0.107, 0.091],
    [-0.34, 0.022, 0.088, 0.044],
  ]);
  for (const sign of [-1, 1]) {
    ball(neck, ink, sign * 0.15, 0.071, -0.336, 0.076, 0.075, 0.106);
    ball(neck, iris, sign * 0.17, 0.075, -0.357, 0.043, 0.043, 0.047);
    ball(neck, ink, sign * 0.181, 0.075, -0.37, 0.026);
    const brow = ball(
      neck,
      silver,
      sign * 0.142,
      0.122,
      -0.345,
      0.107,
      0.065,
      0.213,
    );
    brow.rotation.x = -0.26;
    brow.rotation.y = sign * 0.38;
    ball(neck, ink, sign * 0.084, 0.036, -0.506, 0.018, 0.015, 0.033);
    ball(bird, dark, sign * 0.13, -0.174, 0.44, 0.147, 0.166, 0.518);
  }
  const collar: Plume[] = [];
  for (let i = 0; i < 23; i++) {
    const a = (i * Math.PI * 2) / 23,
      x = Math.sin(a),
      y = Math.cos(a);
    collar.push([
      0.18 * x,
      0.044 + 0.142 * y,
      -0.16,
      x * 0.135,
      0.19 * y - 0.051,
      0.49 + 0.08 * Math.sin(i * 27),
      0.055,
      0.89,
    ]);
  }
  plumage(neck, collar, vanes);
  const shine = new PointLight("uplight", V(), s);
  shine.range = 4;
  shine.diffuse = C("#ff2916");
  shine.specular = C("#ff5540");
  const fill = new PointLight("sky reflection", V(), s);
  fill.range = 6;
  fill.diffuse = C("#b7c9e6");
  fill.intensity = 1.24;
  const body = bird.getChildMeshes();
  shine.includedOnlyMeshes = body;
  fill.includedOnlyMeshes = body;
  for (const m of [silver, vanes, dark, hook]) m.maxSimultaneousLights = 6;
  const haze = group(s, "horizon", 0, 0, 0);
  const sun = flare(haze, tex, 0, 0, 0, 24, 16, "#ec2f16", 0.58);
  return ({ p, t, portrait: q, beat }: Frame) => {
    const show = p >= 1.184;
    if (bird.isEnabled() !== show) {
      const host = s.getEngine().getRenderingCanvas()?.parentElement;
      if (host) host.dataset.flight = show ? "airborne" : "waiting";
    }
    bird.setEnabled(show);
    haze.setEnabled(show);
    shine.setEnabled(show);
    fill.setEnabled(show);
    if (!show) return;
    const arrival = smooth(1.184, 1.264, p),
      turn = Math.sin(Math.PI * arrival);
    const flap = t * 2.65 + arrival * 6.28;
    const stroke =
      0.1 +
      (0.27 + 0.28 * (1 - arrival)) *
        Math.cos(flap) *
        (0.42 + 0.58 * Math.sin(t * 0.58) ** 2) +
      0.09 * beat;
    const z = track(p, 3) + 9.4 + (1 - arrival) * 7;
    bird.position.set(
      mix(5.4, 2.62 - 0.18 * q, arrival) +
        Math.cos(t * 0.44) * 0.11 -
        turn * 0.84,
      mix(-3.6, 1.42, arrival) +
        Math.sin(t * 0.91) * 0.13 +
        0.3 * q +
        turn * 1.65,
      z,
    );
    bird.scaling.setAll(
      (1 - 0.3 * q) * (1.01 + 0.13 * turn) * smooth(1.184, 1.206, p),
    );
    bird.rotation.set(
      -0.36 + 0.05 * Math.sin(t * 0.58) + turn * 0.58,
      1.1 + (1 - arrival) * 1.45 + 0.12 * Math.sin(t * 0.4),
      0.18 * Math.sin(t * 0.7) + 0.23 - turn * 0.58,
    );
    neck.rotation.y = 0.15 * Math.sin(t * 0.6) + 0.14;
    neck.rotation.x = 0.14 - turn * 0.32;
    for (const { shoulder, wrist } of wings) {
      shoulder.rotation.z = stroke * shoulder.scaling.x;
      wrist.rotation.z = 0.21 * Math.sin(flap - 0.48) - 0.1;
    }
    shine.position
      .copyFrom(bird.position)
      .addInPlaceFromFloats(0, -1.66, -0.28);
    shine.intensity = 1.15 + beat;
    fill.position.copyFrom(bird.position).addInPlaceFromFloats(-1.6, 2, -2.1);
    haze.position.set(2, 1, track(p, 3) + 16);
    sun.alpha = arrival * 0.22;
  };
}
