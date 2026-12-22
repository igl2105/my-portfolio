import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { Vector4 } from "@babylonjs/core/Maths/math.vector";
import {
  CreateSphere,
  ball,
  group,
  lit,
  matte,
  mix,
  place,
  random,
  smooth,
  surface,
  type Material,
  type Mesh,
  type Scene,
  type TransformNode,
  type Vector3,
} from "../engine/tools";
import { glsl, wgsl } from "../shaders/pinion";

// The beak points along +Z and the right wing along +X. Every feather is an
// instance posed from the arm bones each frame, so the wing can fold like a fan
// instead of swinging as one plank.
export type Wing = {
  lift: number; // shoulder elevation
  drop: number; // hand below the arm
  fold: number; // 0 is fully spread, 1 is tucked
  sweep: number; // whole wing forward
  twist: number; // leading edge up
  flex: number; // upward bend of the loaded tips
  slot: number; // vanes opening on the upstroke
};
export type Tail = { fan: number; pitch: number; roll: number };
type RGB = [number, number, number];

const bones = [0.58, 0.9, 0.54];
const reach = bones[0] + bones[1] + bones[2];
const elbow = bones[0] / reach,
  wrist = (bones[0] + bones[1]) / reach;
const spread = [-0.26, 0.23, -0.13],
  tucked = [-1.12, 1.02, -1.3];
const steps = 24;

// A unit feather. Y holds the curve and camber, which the instance matrix
// scales, so the same mesh can lie relaxed or bend under load.
function feather(
  parent: TransformNode,
  name: string,
  mat: Material,
  rows: number,
  notch: number,
  hand: number,
) {
  const across = [-1, -0.6, -0.08, 0, 0.08, 0.6, 1],
    n = across.length;
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = [],
    tint: number[] = [];
  for (let j = 0; j <= rows; j++) {
    // Crowd the rows towards the tip, where the outline curves.
    const t = 1 - (1 - j / rows) ** 1.8;
    const end = notch ? 0.2 : 0.3;
    const round = Math.sqrt(1 - smooth(1 - end * 1.5, 1, t) ** 1.6 * 0.985);
    const body = (0.34 + 0.66 * smooth(0, 0.2, t)) * round;
    for (const [i, k] of across.entries()) {
      const leading = k * hand < 0;
      const slim = 1 - notch * smooth(0.36, 0.62, t) * (leading ? 0.72 : 1);
      const vane = notch ? (leading ? 0.62 : 1.16) : 1;
      pos.push(
        0.5 * k * body * slim * vane,
        t * t - 0.3 * Math.abs(k) ** 1.6 * (1 - 0.45 * t),
        t,
      );
      const shaft = k ? 1 : 1.3;
      const fringe = notch
        ? 1 + 0.16 * Math.abs(k)
        : 0.82 + 0.36 * Math.max(Math.abs(k) ** 3, smooth(0.82, 1, t));
      const along = notch
        ? mix(0.95, 0.5, smooth(0.25, 0.95, t))
        : mix(0.42, 1, smooth(0.16, 0.66, t));
      const c = shaft * fringe * along;
      tint.push(c, c, c, shaft > 1 ? 0.2 : smooth(0.1, 0.6, t));
      uv.push(k, t);
      const q = j * n + i;
      if (i && j) idx.push(q - n - 1, q - 1, q, q, q - n, q - n - 1);
    }
  }
  const mesh = surface(parent, name, pos, idx, mat, uv);
  mesh.setVerticesData("color", tint);
  mesh.hasVertexAlpha = false;
  return mesh;
}

class Flock {
  readonly matrix: Float32Array;
  private readonly tint: Float32Array;
  private next = 0;
  constructor(
    readonly mesh: Mesh,
    readonly count: number,
  ) {
    this.matrix = new Float32Array(count * 16);
    this.tint = new Float32Array(count * 4);
    // Instances move every frame, so the mesh bounds cannot describe them.
    mesh.alwaysSelectAsActiveMesh = true;
    mesh.isPickable = false;
  }
  add([r, g, b]: RGB, shade: number, sheer = 0) {
    const k = this.next++;
    this.tint.set([r * shade, g * shade, b * shade, sheer], k * 4);
    return k;
  }
  // Root, quill direction, upper side, roll about the quill, width, bend, length.
  put(
    k: number,
    px: number,
    py: number,
    pz: number,
    dx: number,
    dy: number,
    dz: number,
    nx: number,
    ny: number,
    nz: number,
    roll: number,
    width: number,
    bend: number,
    length: number,
  ) {
    let l = 1 / Math.hypot(dx, dy, dz);
    dx *= l;
    dy *= l;
    dz *= l;
    const d = nx * dx + ny * dy + nz * dz;
    nx -= d * dx;
    ny -= d * dy;
    nz -= d * dz;
    l = 1 / Math.hypot(nx, ny, nz);
    nx *= l;
    ny *= l;
    nz *= l;
    const ax = ny * dz - nz * dy,
      ay = nz * dx - nx * dz,
      az = nx * dy - ny * dx;
    const c = Math.cos(roll),
      q = Math.sin(roll);
    const m = this.matrix,
      i = k * 16;
    m[i] = (ax * c + nx * q) * width;
    m[i + 1] = (ay * c + ny * q) * width;
    m[i + 2] = (az * c + nz * q) * width;
    m[i + 4] = (nx * c - ax * q) * bend;
    m[i + 5] = (ny * c - ay * q) * bend;
    m[i + 6] = (nz * c - az * q) * bend;
    m[i + 8] = dx * length;
    m[i + 9] = dy * length;
    m[i + 10] = dz * length;
    m[i + 12] = px;
    m[i + 13] = py;
    m[i + 14] = pz;
    m[i + 15] = 1;
  }
  finish(still = false) {
    this.mesh.thinInstanceSetBuffer("matrix", this.matrix, 16, still);
    this.mesh.thinInstanceSetBuffer("color", this.tint, 4, true);
  }
  flush() {
    this.mesh.thinInstanceBufferUpdated("matrix");
  }
}

// Sections along the spine: depth, elevation, half-width, half-height.
function loft(
  parent: TransformNode,
  name: string,
  m: Material,
  sections: number[][],
  tint: RGB = [0, 0, 0],
) {
  const pos: number[] = [],
    idx: number[] = [],
    round = 20;
  sections.forEach(([z, y, w, h], i) => {
    for (let j = 0; j < round; j++) {
      const a = (j / round) * Math.PI * 2;
      pos.push(w * Math.cos(a), y + h * Math.sin(a), z);
      const k = i * round + j,
        l = i * round + ((j + 1) % round);
      if (i) idx.push(k - round, l, k, l, k - round, l - round);
    }
  });
  return bare(surface(parent, name, pos, idx, m), tint);
}
// Anything without vanes still needs the attributes the plumage shader reads.
function bare(mesh: Mesh, tint: RGB) {
  const n = mesh.getTotalVertices();
  mesh.setVerticesData("uv", new Float32Array(n * 2));
  mesh.setVerticesData(
    "color",
    Array.from({ length: n }, () => [...tint, 0]).flat(),
  );
  mesh.hasVertexAlpha = false;
  return mesh;
}

type Quill = {
  u: number; // position along the arm
  length: number;
  width: number;
  rise: number; // above the arm, negative for the underwing
  fore: number; // ahead of the arm
  dip: number; // trailing edge towards the flight feathers
  stiff: number; // share of the flex
  flock: number[]; // instance for the left and right wing
  flight: boolean;
};

export function bird(s: Scene, low: boolean) {
  const root = group(s, "Aquila", 0, 0, 0);
  const rand = random(4177);
  const gpu = s.getEngine().isWebGPU;
  const vanes = new ShaderMaterial("plumage", s, gpu ? wgsl : glsl, {
    shaderLanguage: gpu ? 1 : 0,
    attributes: ["position", "normal", "uv", "color"],
    uniforms: ["world", "viewProjection", "eye", "sun", "lamp"],
  });
  vanes.backFaceCulling = false;
  const horn = matte(s, "horn", "#3b3a40", 0.75),
    ink = matte(s, "onyx", "#05060a", 0.6),
    iris = lit(s, "iris", "#ffb054");
  horn.backFaceCulling = false;
  horn.twoSidedLighting = true;
  const graphite: RGB = [0.125, 0.128, 0.142],
    slate: RGB = [0.185, 0.19, 0.208],
    silver: RGB = [0.72, 0.71, 0.7];

  // Feather tables, listed from the trailing edge towards the leading edge.
  const primaries: Quill[] = [],
    plumes: Quill[] = [];
  const quill = (q: Partial<Quill> & { u: number; length: number }): Quill => ({
    width: 0.2,
    rise: 0,
    fore: -0.03,
    dip: 0.05,
    stiff: 0.6,
    flock: [],
    flight: false,
    ...q,
  });
  for (let i = 0; i < 10; i++) {
    const f = i / 9;
    primaries.push(
      quill({
        u: mix(wrist + 0.012, 1, f),
        length: [1.03, 1.1, 1.18, 1.27, 1.36, 1.43, 1.47, 1.46, 1.39, 1.22][i],
        width: mix(0.235, 0.2, f),
        rise: -0.0035 * i,
        dip: 0.045,
        stiff: 1,
        flight: true,
      }),
    );
  }
  for (let i = 0; i < 18; i++) {
    const f = i / 17;
    plumes.push(
      quill({
        u: mix(0.04, wrist - 0.008, f),
        length: 0.9 + 0.15 * Math.sin(Math.PI * Math.min(1, f * 1.25 + 0.06)),
        width: 0.205,
        rise: -0.002 * (i % 2),
        stiff: 0.45,
        flight: true,
      }),
    );
  }
  const rows: [number, number, number, number, number, number][] = [
    // count, length, width, rise, fore, dip
    [27, 0.5, 0.17, 0.026, -0.01, 0.075],
    [25, 0.33, 0.155, 0.047, 0.03, 0.12],
    [25, 0.235, 0.135, 0.06, 0.07, 0.16],
    [24, 0.2, 0.12, 0.05, 0.12, 0.28],
    [26, 0.44, 0.17, -0.026, 0, -0.06],
    [24, 0.28, 0.15, -0.045, 0.05, -0.13],
    [23, 0.2, 0.12, -0.035, 0.12, -0.26],
  ];
  if (!low)
    rows.push(
      [27, 0.16, 0.11, 0.066, 0.1, 0.2],
      [28, 0.13, 0.1, 0.022, 0.15, 0.5],
      [27, 0.13, 0.1, -0.012, 0.15, -0.4],
    );
  for (const [count, length, width, rise, fore, dip] of rows)
    for (let i = 0; i < count; i++) {
      const u = (i + 0.45) / count;
      plumes.push(
        quill({
          u,
          length: length * (1 - 0.16 * u) * (0.94 + 0.12 * rand()),
          width: width * (1 - 0.2 * smooth(0.6, 1, u)),
          rise: rise * (1 - 0.32 * u),
          fore: fore * (1 - 0.3 * u),
          dip,
          stiff: 0.22,
        }),
      );
    }
  const scapulars = 9,
    rectrices = 12,
    tailCoverts = 18;
  const rowsOf = low ? 7 : 12;
  const tips = [-1, 1].map(
    (side) =>
      new Flock(
        feather(root, "flight feathers", vanes, rowsOf, 0.5, side),
        primaries.length,
      ),
  );
  const coat = new Flock(
    feather(root, "flight feathers", vanes, low ? 6 : 9, 0, 1),
    (plumes.length + scapulars) * 2 + rectrices + tailCoverts,
  );
  for (const q of primaries)
    q.flock = tips.map((f) => f.add(slate, 0.85 + 0.3 * rand(), 0.9));
  for (const q of plumes)
    q.flock = [0, 1].map(() =>
      coat.add(
        q.flight ? slate : graphite,
        0.78 + 0.44 * rand(),
        q.flight ? 0.5 : 0,
      ),
    );
  const shoulders = [-1, 1].map(() =>
    Array.from({ length: scapulars }, () =>
      coat.add(graphite, 0.85 + 0.35 * rand()),
    ),
  );
  const fan = Array.from({ length: rectrices }, () =>
    coat.add(silver, 0.86 + 0.14 * rand(), 0.75),
  );
  const rump = Array.from({ length: tailCoverts }, () =>
    coat.add(silver, 0.7 + 0.2 * rand(), 0.1),
  );
  coat.finish();
  tips.forEach((f) => f.finish());

  // Muscle over the arm bones, hidden under the smallest coverts.
  const muscle = bare(
    CreateSphere("down", { diameter: 1, segments: 6 }, s),
    [0.5, 0.5, 0.5],
  );
  muscle.parent = root;
  muscle.material = vanes;
  const limb = new Flock(muscle, 6);
  for (let i = 0; i < 6; i++) limb.add(graphite, 1);
  limb.finish();

  loft(
    root,
    "graphite",
    vanes,
    [
      [-1.04, 0.015, 0.05, 0.02],
      [-0.86, 0.01, 0.11, 0.06],
      [-0.66, 0, 0.16, 0.115],
      [-0.4, -0.02, 0.222, 0.19],
      [-0.02, -0.045, 0.28, 0.262],
      [0.3, -0.03, 0.28, 0.27],
      [0.52, 0.015, 0.21, 0.21],
      [0.68, 0.045, 0.15, 0.15],
    ],
    [0.06, 0.06, 0.068],
  );
  const neck = place(group(s, "gaze", 0, 0, 0), root, 0, 0.05, 0.44);
  loft(
    neck,
    "crown",
    vanes,
    [
      [-0.08, -0.02, 0.2, 0.195],
      [0.1, 0.01, 0.166, 0.168],
      [0.24, 0.038, 0.146, 0.15],
      [0.37, 0.054, 0.148, 0.148],
      [0.47, 0.056, 0.138, 0.13],
      [0.55, 0.048, 0.112, 0.106],
      [0.6, 0.04, 0.076, 0.078],
      [0.62, 0.036, 0.02, 0.02],
    ],
    [0.46, 0.45, 0.44],
  );
  loft(neck, "horn", horn, [
    [0.54, 0.026, 0.082, 0.088],
    [0.63, 0.034, 0.071, 0.08],
    [0.71, 0.025, 0.053, 0.067],
    [0.775, -0.002, 0.034, 0.056],
    [0.81, -0.05, 0.018, 0.04],
    [0.818, -0.1, 0.004, 0.014],
  ]);
  const knob = (
    parent: TransformNode,
    tint: RGB,
    ...at: [number, number, number, number, number, number]
  ) => bare(ball(parent, vanes, ...at, 8), tint);
  for (const side of [-1, 1]) {
    ball(neck, ink, side * 0.112, 0.07, 0.5, 0.058, 0.058, 0.076, 8);
    ball(neck, iris, side * 0.123, 0.071, 0.507, 0.036, 0.04, 0.046, 8);
    ball(neck, ink, side * 0.134, 0.071, 0.511, 0.02, 0.024, 0.026, 8);
    const brow = knob(
      neck,
      [0.6, 0.59, 0.58],
      side * 0.1,
      0.117,
      0.48,
      0.085,
      0.04,
      0.2,
    );
    brow.rotation.set(0.24, side * -0.3, side * -0.35);
    // Feet stay tucked against the undertail in flight.
    knob(root, [0.12, 0.1, 0.09], side * 0.08, -0.15, -0.62, 0.07, 0.06, 0.3);
    knob(root, [0.12, 0.1, 0.09], side * 0.08, -0.14, -0.8, 0.09, 0.04, 0.16);
  }

  // Contour feathers follow the body and fade into the pale hackles.
  function contour(
    parent: TransformNode,
    tint: (z: number) => RGB,
    rings: number[][],
    around: number,
    length: number,
    width: number,
  ) {
    const f = new Flock(
      feather(parent, parent === neck ? "hackles" : "contour", vanes, 5, 0, 1),
      rings.length * around,
    );
    rings.forEach(([z, y, w, h, slope], i) => {
      for (let j = 0; j < around; j++) {
        const a = ((j + (i % 2) * 0.5) / around) * Math.PI * 2;
        const nx = Math.cos(a) / w,
          ny = Math.sin(a) / h;
        const k = f.add(tint(z), 0.74 + 0.46 * rand());
        const size = 0.88 + 0.28 * rand();
        f.put(
          k,
          w * Math.cos(a) * 0.985,
          y + h * Math.sin(a) * 0.985,
          z,
          Math.cos(a) * (slope + 0.05),
          Math.sin(a) * (slope + 0.05),
          -1,
          nx,
          ny,
          0,
          (rand() - 0.5) * 0.2,
          width * size,
          0.03 * length,
          length * size,
        );
      }
    });
    f.finish(true);
    return f.mesh;
  }
  const skin = [
    [0.58, 0.02, 0.208, 0.208, 0.16],
    [0.49, 0, 0.238, 0.235, 0.14],
    [0.39, -0.02, 0.264, 0.258, 0.1],
    [0.28, -0.032, 0.283, 0.272, 0.04],
    [0.16, -0.038, 0.286, 0.272, 0],
    [0.04, -0.043, 0.284, 0.266, -0.03],
    [-0.09, -0.044, 0.276, 0.256, -0.08],
    [-0.22, -0.035, 0.258, 0.234, -0.12],
    [-0.35, -0.026, 0.236, 0.208, -0.18],
    [-0.48, -0.016, 0.208, 0.172, -0.24],
    [-0.6, -0.004, 0.178, 0.136, -0.3],
    [-0.71, 0.004, 0.15, 0.098, -0.32],
    [-0.81, 0.01, 0.122, 0.064, -0.3],
  ];
  const blend = (z: number): RGB => {
    const f = Math.max(smooth(0.46, 0.6, z), smooth(-0.56, -0.7, z));
    return [0, 1, 2].map((i) => mix(graphite[i], silver[i], f)) as RGB;
  };
  contour(root, blend, skin, low ? 12 : 16, 0.28, 0.16);
  contour(
    neck,
    () => silver,
    [
      [0.5, 0.054, 0.134, 0.126, -0.1],
      [0.44, 0.056, 0.143, 0.138, -0.05],
      [0.37, 0.054, 0.149, 0.149, 0],
      [0.3, 0.045, 0.148, 0.15, 0.02],
      [0.23, 0.036, 0.149, 0.153, 0.04],
      [0.15, 0.02, 0.158, 0.16, 0.08],
      [0.07, 0.004, 0.172, 0.174, 0.1],
      [-0.01, -0.012, 0.188, 0.188, 0.1],
    ],
    low ? 11 : 16,
    0.19,
    0.085,
  );

  // Arm stations are solved once per wing, then shared by all its feathers.
  const X = new Float32Array(steps + 1),
    Y = new Float32Array(steps + 1),
    Z = new Float32Array(steps + 1),
    E = new Float32Array(steps + 1);
  function solve(side: number, w: Wing) {
    const [a, b, c] = spread.map(
      (open, i) => mix(open, tucked[i], w.fold) + w.sweep,
    );
    const inPlane = (u: number) =>
      mix(
        mix(a, b, smooth(elbow - 0.08, elbow + 0.08, u)),
        c,
        smooth(wrist - 0.07, wrist + 0.07, u),
      );
    const rise = (u: number) =>
      w.lift * (1 - 0.1 * u) +
      0.1 * (1 - u) -
      0.05 * u +
      w.drop * smooth(elbow, wrist + 0.1, u);
    let x = 0.15,
      y = 0.085,
      z = 0.3;
    for (let j = 0; j <= steps; j++) {
      const u = j / steps;
      X[j] = x * side;
      Y[j] = y;
      Z[j] = z;
      E[j] = rise(u);
      const m = (j + 0.5) / steps,
        e = rise(m),
        p = inPlane(m),
        d = reach / steps;
      x += d * Math.cos(p) * Math.cos(e);
      y += d * Math.cos(p) * Math.sin(e);
      z += d * Math.sin(p);
    }
    const back = w.sweep * 0.6;
    const hand = c + 0.03;
    const bearing = (u: number) =>
      u < wrist
        ? mix(-1.7, -1.42, u / wrist) + back
        : mix(-1.42 + back, hand, ((u - wrist) / (1 - wrist)) ** 1.12);
    const set = (f: Flock, k: number, q: Quill, time: number) => {
      const at = Math.min(steps - 1e-4, q.u * steps),
        j = Math.floor(at),
        m = at - j;
      const e = mix(E[j], E[j + 1], m),
        twist = w.twist * (0.4 + 0.6 * q.u) - 0.04;
      const ce = Math.cos(e),
        se = Math.sin(e),
        ct = Math.cos(twist),
        st = Math.sin(twist);
      // Span, forward and up at this point of the arm.
      const nx0 = -side * se,
        fx = nx0 * st,
        fy = ce * st,
        fz = ct,
        nx = nx0 * ct,
        ny = ce * ct,
        nz = -st;
      const flutter = q.flight
        ? 0.011 * Math.sin(time * 17 + q.u * 46 + side)
        : 0;
      const bear = bearing(q.u),
        ca = Math.cos(bear),
        sa = Math.sin(bear),
        dip = q.dip + flutter;
      const under = q.rise < 0 && !q.flight ? -1 : 1;
      f.put(
        k,
        mix(X[j], X[j + 1], m) + fx * q.fore + nx * q.rise,
        mix(Y[j], Y[j + 1], m) + fy * q.fore + ny * q.rise,
        mix(Z[j], Z[j + 1], m) + fz * q.fore + nz * q.rise,
        side * ce * ca + fx * sa - nx * dip,
        se * ca + fy * sa - ny * dip,
        fz * sa - nz * dip,
        nx * under,
        ny * under,
        nz * under,
        // Inner vanes lie over their outer neighbour and part on the upstroke.
        side * under * (-0.07 - (q.flight ? w.slot : 0)),
        q.width,
        (0.05 + w.flex * q.stiff) * q.length,
        q.length,
      );
    };
    return set;
  }
  function pose(left: Wing, right: Wing, tail: Tail, time: number) {
    [left, right].forEach((w, n) => {
      const side = n ? 1 : -1;
      const set = solve(side, w);
      for (const q of primaries) set(tips[n], q.flock[n], q, time);
      for (const q of plumes) set(coat, q.flock[n], q, time);
      // Scapulars bridge the back and the moving shoulder.
      const half = w.lift * 0.45;
      shoulders[n].forEach((k, i) => {
        const f = i / (scapulars - 1);
        const x = 0.1 + 0.17 * f,
          e = half * f;
        coat.put(
          k,
          side * x,
          0.205 - 0.075 * f + x * Math.sin(e) * 0.8,
          0.34 - 0.06 * f - 0.17 * (i % 3) * 0.5,
          side * (0.05 + 0.1 * f),
          -0.06,
          -1,
          side * (0.3 * f - Math.sin(e)),
          1,
          0.1,
          0,
          0.185,
          0.05,
          0.5 + 0.08 * (i % 2),
        );
      });
      const joints = [0, elbow, wrist, 1];
      for (let i = 0; i < 3; i++) {
        const p = Math.round(joints[i] * steps),
          q = Math.round(joints[i + 1] * steps);
        const dx = X[q] - X[p],
          dy = Y[q] - Y[p],
          dz = Z[q] - Z[p],
          l = Math.hypot(dx, dy, dz);
        limb.put(
          n * 3 + i,
          (X[p] + X[q]) / 2,
          (Y[p] + Y[q]) / 2,
          (Z[p] + Z[q]) / 2 + 0.03,
          dx,
          dy,
          dz,
          -side * Math.sin(w.lift),
          Math.cos(w.lift),
          0,
          0,
          [0.25, 0.22, 0.15][i],
          [0.13, 0.1, 0.06][i],
          l * 1.28,
        );
      }
    });
    const cp = Math.cos(tail.pitch),
      sp = Math.sin(tail.pitch),
      cr = Math.cos(tail.roll),
      sr = Math.sin(tail.roll);
    const plume = (
      k: number,
      f: number,
      length: number,
      width: number,
      rise: number,
      z: number,
      spreadBy: number,
      under = 1,
    ) => {
      const a = f * spreadBy;
      // The outer feathers sit lower, so a fanned tail is gently roofed.
      const x = Math.sin(a),
        y = -0.035 * f * f;
      coat.put(
        k,
        0.06 * f * cr,
        0.02 + rise - 0.016 * Math.abs(f) + 0.06 * f * sr,
        z,
        x * cr - y * sr,
        x * sr + y * cr + sp * Math.cos(a),
        -Math.cos(a) * cp,
        (0.07 * f - sr) * under,
        cr * under,
        sp,
        0,
        width,
        0.05 * length,
        length,
      );
    };
    fan.forEach((k, i) => {
      const f = (i - (rectrices - 1) / 2) / ((rectrices - 1) / 2);
      plume(k, f, 1.02 - 0.07 * f * f, 0.215, 0, -0.74, tail.fan);
    });
    rump.forEach((k, i) => {
      const over = i < 10;
      const n = over ? 10 : tailCoverts - 10,
        f = ((over ? i : i - 10) - (n - 1) / 2) / ((n - 1) / 2);
      plume(
        k,
        f,
        over ? 0.46 : 0.4,
        0.17,
        over ? 0.035 : -0.04,
        -0.62,
        tail.fan * 0.8,
        over ? 1 : -1,
      );
    });
    coat.flush();
    limb.flush();
    tips.forEach((f) => f.flush());
  }
  const sun = new Vector4(),
    lamp = new Vector4();
  function light(
    eye: Vector3,
    to: Vector3,
    strength: number,
    key: number,
    under: number,
    haze: number,
  ) {
    const l = 1 / to.length();
    vanes.setVector3("eye", eye);
    vanes.setVector4("sun", sun.set(to.x * l, to.y * l, to.z * l, strength));
    vanes.setVector4("lamp", lamp.set(key, under, haze, 0));
  }
  return { root, neck, pose, light };
}
