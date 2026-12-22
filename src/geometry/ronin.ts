import { Quaternion } from "@babylonjs/core/Maths/math.vector";
import {
  V,
  Vector3,
  Matrix,
  clamp,
  lit,
  group,
  place,
  flare,
  smooth,
  mix,
  random,
  VertexData,
  type TransformNode,
  type Material,
  type Texture,
} from "../engine/tools";
import { Forge, iron, ink, brass, silver, wire, slate } from "./forge";
import {
  blade as swordAt,
  body as bodyAt,
  elbows,
  posture,
  trunk,
} from "./kata";
import { steel as blank } from "./slashArc";
import type { Slash } from "../scenes/slash";

function helmet(parent: TransformNode, metal: Material, tex: Texture) {
  const s = parent.getScene(),
    helm = new Forge(),
    eyes = new Forge(),
    crest = new Forge();
  const head = place(group(s, "kabuto", 0, 0, 0), parent, 0, 1.94, -0.15);
  helm.loft(
    [
      [-0.45, 0.16, 0.22, 0, -0.13],
      [-0.25, 0.342, 0.362],
      [0.12, 0.394, 0.424],
      [0.36, 0.2, 0.24],
    ],
    ink,
  );
  helm.loft(
    [
      [0.072, 0.49, 0.61, 0, -0.06],
      [0.135, 0.457, 0.492],
      [0.22, 0.445, 0.47],
      [0.36, 0.39, 0.401],
      [0.456, 0.301, 0.315],
      [0.524, 0.17, 0.18],
      [0.55, 0, 0],
    ],
    iron,
    36,
  );
  helm.loft(
    [
      [0.068, 0.492, 0.616, 0, -0.06],
      [0.085, 0.491, 0.612, 0, -0.06],
    ],
    silver,
    36,
  );
  helm.loft(
    [
      [0.156, 0.461, 0.505],
      [0.183, 0.46, 0.5],
    ],
    brass,
    36,
  );
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7;
    let last = V(0, 0.556, 0);
    for (let j = 1; j <= 8; j++) {
      const u = j * 0.192,
        pt = V(
          0.456 * Math.sin(u) * Math.sin(a),
          0.18 + 0.371 * Math.cos(u),
          -0.49 * Math.sin(u) * Math.cos(a),
        );
      helm.rod(last, pt, 0.009, slate, 0.01, 5);
      last = pt;
    }
  }
  helm.plates(0.185, -0.152, 0.506, 0.53, 0.051, 4, 12, 1.01, 5.27);
  helm.loft(
    [
      [-0.465, 0.119, 0.14, 0, -0.242],
      [-0.43, 0.161, 0.18, 0, -0.233],
      [-0.36, 0.192, 0.185, 0, -0.24],
      [-0.235, 0.282, 0.207, 0, -0.194],
      [-0.121, 0.332, 0.166, 0, -0.214],
    ],
    slate,
    10,
  );
  for (const sign of [-1, 1]) {
    const at = (x: number, y: number, z: number) => V(sign * x, y, z);
    helm.panel(
      [
        at(0, -0.074, -0.449),
        at(0.333, 0.014, -0.264),
        at(0.32, -0.19, -0.255),
        at(0.163, -0.391, -0.351),
        at(0, -0.317, -0.437),
      ],
      at(0.178, -0.15, -0.447),
      slate,
    );
    helm.panel(
      [at(0, -0.049, -0.451), at(0.1, -0.18, -0.441), at(0, -0.224, -0.534)],
      at(0.012, -0.166, -0.525),
      silver,
    );
    helm.rod(at(0.028, -0.266, -0.455), at(0.174, -0.293, -0.407), 0.018, ink);
    for (let j = 0; j < 4; j++)
      helm.rod(
        at(0.165 + j * 0.024, -0.177 + j * 0.017, -0.448 + j * 0.021),
        at(0.165 + j * 0.024, -0.253 + j * 0.023, -0.418 + j * 0.02),
        0.009,
        ink,
      );
    eyes.rod(
      at(0, -0.052, -0.46),
      at(0.172, -0.037, -0.44),
      0.016,
      wire,
      0.023,
    );
    eyes.rod(
      at(0.172, -0.037, -0.44),
      at(0.34, 0.021, -0.306),
      0.023,
      wire,
      0.005,
    );
    helm.rod(at(0.31, -0.11, 0), at(0.425, -0.11, 0), 0.141, slate);
    helm.rod(at(0.421, -0.11, 0), at(0.44, -0.11, 0), 0.098, brass);
    // Crescent crest with a sharpened spine.
    const curve = (t: number) =>
      at(
        0.074 + 1.16 * t,
        0.227 + 0.89 * t - 0.12 * Math.sin(t * 6),
        -0.588 + 0.51 * t * t,
      );
    for (let i = 0; i < 24; i++) {
      const t = i / 24,
        u = (i + 1) / 24;
      const edge = (p: number) =>
        curve(p).add(
          V(-sign * 0.092 * (1 - p), 0.186 * (1 - p), -0.117 * (1 - p)),
        );
      if (i === 0) {
        crest.vertex(curve(t), brass);
        crest.vertex(edge(t), brass);
      }
      crest.vertex(curve(u), i < 5 ? brass : slate);
      crest.strip(crest.vertex(edge(u), silver), 2);
      helm.rod(curve(t), curve(u), 0.012 * (1 - t), brass, 0.012 * (1 - u), 4);
    }
  }
  for (const [r, z] of [
    [0.165, -0.615],
    [0.137, -0.632],
    [0.071, -0.647],
    [0.035, -0.66],
  ])
    helm.rod(
      V(0, 0.267, z + 0.041),
      V(0, 0.267, z),
      r,
      r === 0.137 ? iron : brass,
      r,
      24,
    );
  helm.mesh(head, "crescent helm", metal);
  crest.mesh(head, "crescent", metal);
  eyes.mesh(head, "visor", lit(s, "red optic", "#ff3923"));
  flare(head, tex, 0, -0.036, -0.535, 1.36, 0.26, "#ff1206", 0.92);
  return head;
}

function mantle(parent: TransformNode, metal: Material, low: boolean) {
  const cloth = new Forge(),
    cols = low ? 22 : 42,
    rows = low ? 32 : 64,
    rand = random(851);
  const lengths = Array.from(
    { length: rows + 1 },
    (_, i) =>
      3.12 +
      0.44 * Math.sin((i / rows) * 19) +
      0.25 * Math.cos((i / rows) * 40) +
      0.52 * rand() -
      (rand() < 0.15 ? 0.92 : 0),
  );
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const k = cloth.vertex(
        V(j, i, 0),
        i === rows || i === 0
          ? [0.21, 0.081, 0.057, 0.13]
          : [0.059, 0.062, 0.081, 0.03],
      );
      if (i * j) cloth.strip(k, cols + 1);
    }
  }
  const mesh = cloth.mesh(parent, "torn silk", metal);
  const xyz = new Float32Array(cloth.positions.length),
    normals = new Float32Array(xyz.length);
  mesh.setVerticesData("position", xyz, true);
  mesh.setVerticesData("normal", normals, true);
  mesh.alwaysSelectAsActiveMesh = true;
  // Hung across the shoulder blades. Each row further out follows where the
  // shoulders were a moment earlier, so a lunge drags the silk behind it.
  const yoke = (ms: number) => {
    const { hips, chest } = trunk(ms);
    const frame = Matrix.RotationYawPitchRoll(chest[0], chest[1], chest[2]);
    const seat = V(hips[0], hips[1], hips[2]);
    return [V(0.5, 1.5, 0.3), V(-0.62, 1.4, 0.34)].map((v) =>
      Vector3.TransformCoordinates(v, frame).addInPlace(seat),
    );
  };
  const drag = 210;
  return (time: number, past: Slash["past"], lift: number) => {
    const line = Array.from({ length: 9 }, (_, n) =>
      yoke(past((drag * n) / 8)),
    );
    // The wind keeps the silk behind him even when he backs away quickly.
    for (const row of line)
      row.forEach((v, i) => {
        v.x = Math.max(v.x, line[0][i].x - 0.15);
        v.z = Math.max(v.z, line[0][i].z - 0.1);
      });
    for (let i = 0, k = 0; i <= rows; i++) {
      const v = i / rows;
      for (let j = 0; j <= cols; j++) {
        const u = j / cols,
          wave = 3.1 * time - u * 9 + v * 5,
          fold = Math.sin(v * 29 + u * 2 + Math.cos(wave) * 0.75);
        const n = Math.min(7, Math.floor(u * 8)),
          w = u * 8 - n,
          [r0, l0] = line[n],
          [r1, l1] = line[n + 1];
        const at = (axis: "x" | "y" | "z") =>
          mix(mix(r0[axis], r1[axis], w), mix(l0[axis], l1[axis], w), v);
        const length = u * (2.9 + u ** 4 * (lengths[i] - 2.9)),
          loose = Math.min(1, u * 5);
        xyz[k++] =
          at("x") + length * (0.92 - 0.3 * v) + fold * (0.02 + 0.045 * loose);
        xyz[k++] =
          at("y") +
          lift -
          u * (0.3 + 1.75 * v) +
          u * 0.26 * Math.sin(wave) +
          0.13 * loose * fold;
        xyz[k++] =
          at("z") +
          u * (0.62 + 0.36 * Math.cos(wave * 0.85)) +
          (0.05 + 0.19 * loose) * fold;
      }
    }
    VertexData.ComputeNormals(xyz, cloth.indices, normals);
    mesh.updateVerticesData("position", xyz);
    mesh.updateVerticesData("normal", normals);
  };
}
// Two bodies that meet at the belt, so the hips can lead the shoulders.
function torso(parent: TransformNode, metal: Material) {
  const core = new Forge(),
    belt = new Forge();
  belt.loft(
    [
      [-0.39, 0.43, 0.322],
      [0, 0.515, 0.382],
      [0.3, 0.5, 0.35],
      [0.36, 0, 0],
    ],
    ink,
  );
  core.loft(
    [
      [0.06, 0.45, 0.34],
      [0.59, 0.515, 0.324],
      [1.23, 0.824, 0.465],
      [1.51, 0.615, 0.293],
      [1.53, 0, 0],
    ],
    ink,
  );
  core.plates(0.19, 0.197, 0.531, 0.395, 0.03, 4);
  core.loft(
    [
      [0.85, 0.654, 0.465],
      [1.11, 0.821, 0.544],
      [1.345, 0.777, 0.459],
      [1.466, 0.475, 0.323],
    ],
    iron,
  );
  core.loft(
    [
      [1.39, 0.31, 0.301],
      [1.83, 0.245, 0.221],
    ],
    ink,
  );
  for (let i = 0; i < 6; i++)
    core.loft(
      [
        [1.44 + i * 0.059, 0.298, 0.282],
        [1.457 + i * 0.059, 0.304, 0.285],
      ],
      slate,
    );
  for (const sign of [-1, 1]) {
    const at = (x: number, y: number, z: number) => V(sign * x, y, z);
    for (let i = 0; i < 3; i++) {
      const y = 0.842 + i * 0.151,
        z = -0.51 - i * 0.022;
      const a = at(0.015, y, z),
        b = at(0.69, y + 0.14, -0.33);
      core.panel(
        [a, b, at(0.662, y + 0.297, -0.315), at(0.033, y + 0.177, z - 0.026)],
        at(0.334, y + 0.115, z - 0.037),
        iron,
      );
      core.rod(a, b, 0.014, i === 2 ? brass : slate);
    }
    core.rod(at(0.34, 1.5, -0.275), at(0.217, 1.19, -0.565), 0.043, wire);
    core.rod(at(0.413, 1.44, -0.284), at(0.278, 1.237, -0.54), 0.016, brass);
  }
  belt.plates(0.127, -0.217, 0.569, 0.433, 0.082, 5, 15, 0.67, 5.61);
  for (let i = 0; i < 3; i++)
    belt.loft(
      [
        [0.023 + i * 0.049, 0.62, 0.493],
        [0.053 + i * 0.049, 0.642, 0.51],
        [0.076 + i * 0.049, 0.62, 0.493],
      ],
      wire,
    );
  for (let i = 0; i < 2; i++) {
    belt.rod(
      V(0.223, 0.086, -0.501),
      V(0.33 + i * 0.13, -0.52 - i * 0.11, -0.74),
      0.031,
      wire,
    );
    belt.rod(
      V(0.33 + i * 0.13, -0.52 - i * 0.11, -0.74),
      V(0.345 + i * 0.13, -0.722 - i * 0.11, -0.82),
      0.028,
      wire,
      0.076,
    );
  }
  return {
    hips: belt.mesh(parent, "belt and tassets", metal),
    chest: core.mesh(parent, "breastplate", metal),
  };
}
function limb(
  parent: TransformNode,
  mat: Material,
  leg: boolean,
  upper: boolean,
) {
  const part = new Forge(),
    r = leg ? 0.245 : 0.169;
  part.rod(V(), V(0, 1, 0), r * 0.75, ink, r * 0.57);
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 * Math.PI) / 7;
    part.rod(
      V(r * 0.64 * Math.sin(a), 0.08, r * 0.64 * Math.cos(a)),
      V(r * 0.57 * Math.sin(a), 0.889, r * 0.57 * Math.cos(a)),
      r * 0.21,
      slate,
    );
  }
  for (const sign of [-1, 1]) {
    for (const [f, w] of [
      [1, 1],
      [1.1, 0.83],
      [1.19, 0.61],
      [1.24, 0.3],
    ]) {
      part.rod(
        V(sign * r * (f - 0.26), 0, 0),
        V(r * sign * f, 0, 0),
        w * r,
        w === 1 ? ink : w === 0.83 ? slate : w === 0.61 ? iron : brass,
        w * r,
        16,
      );
    }
  }
  if (upper) {
    part.loft(
      [
        [-0.166, 0, 0],
        [-0.118, 1.29 * r, 1.29 * r],
        [0.07, 1.34 * r, 1.34 * r],
        [0.598, r, r],
      ],
      ink,
    );
    if (leg) part.plates(0.09, 0.15, 0.452, 0.437, -0.016, 5);
    else part.plates(-0.081, 0.18, 0.41, 0.391, 0.031, 4, 12, -2.78, 2.78);
  } else {
    for (const [y, w] of [
      [0.14, 1.18],
      [0.203, 1.14],
      [0.78, 0.79],
      [0.84, 0.86],
    ]) {
      part.loft(
        [
          [y, r * w, r * w],
          [y + 0.051, r * w, r * w],
        ],
        slate,
      );
    }
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * 0.25 * i;
      part.loft(
        [
          [0.181, r * 1.15, r * 1.15],
          [0.246, r * 1.28, r * 1.28],
          [0.781, r * 0.827, r * 0.827],
          [0.82, r * 0.71, r * 0.71],
        ],
        i % 2 ? iron : slate,
        2,
        a + 0.042,
        a + 0.741,
      );
    }
    if (leg) {
      part.panel(
        [
          V(0, -0.173, -0.29),
          V(0.219, -0.08, -0.25),
          V(0.189, 0.113, -0.26),
          V(0, 0.21, -0.34),
          V(-0.189, 0.113, -0.26),
          V(-0.219, -0.08, -0.25),
        ],
        V(0, 0, -0.423),
        slate,
      );
    }
  }
  const mesh = part.mesh(
    parent,
    leg ? (upper ? "thigh armour" : "greave") : upper ? "pauldron" : "vambrace",
    mat,
  );
  const q = (mesh.rotationQuaternion = Quaternion.Identity());
  return (start: Vector3, end: Vector3, hinge?: Vector3) => {
    const axis = end.subtract(start);
    mesh.position.copyFrom(start);
    mesh.scaling.y = axis.length();
    axis.normalize();
    // With a hinge the caps of the joint turn with the bend.
    if (hinge)
      Quaternion.RotationQuaternionFromAxisToRef(
        hinge,
        axis,
        Vector3.Cross(hinge, axis),
        q,
      );
    else Quaternion.FromUnitVectorsToRef(Vector3.Up(), axis, q);
  };
}

function sword(parent: TransformNode, metal: Material) {
  const s = parent.getScene(),
    hilt = new Forge(),
    blade = new Forge(),
    edge = new Forge();
  hilt.rod(V(-0.61), V(0.674), 0.089, ink);
  for (let i = 0; i < 22; i++) {
    const x = -0.59 + i * 0.056;
    hilt.rod(V(x), V(x + 0.021), 0.097, wire);
  }
  for (const x of [-0.64, -0.59, 0.641])
    hilt.rod(
      V(x - 0.03),
      V(x + 0.029),
      x < 0 ? 0.283 : 0.115,
      x === -0.59 ? iron : brass,
      undefined,
      24,
    );
  const curve = (u: number) =>
    V(-blank.from - blank.long * u, -blank.bow * u * u, 0);
  const w = (p: number) => 0.078 * (1 - smooth(0.9, 1, p));
  // Long runs along the spine and the edge. Short ones glitter at each joint.
  const runs = [0, 0.3, 0.6, 0.9, 0.95, 1];
  for (let j = 1; j < runs.length; j++) {
    const [a, b] = [runs[j - 1], runs[j]];
    blade.rod(
      curve(a).add(V(0, w(a))),
      curve(b).add(V(0, w(b))),
      0.019,
      slate,
      j === 5 ? 0.004 : 0.019,
    );
    edge.rod(
      curve(a).subtract(V(0, w(a))),
      curve(b).subtract(V(0, w(b))),
      0.012,
      wire,
      j === 5 ? 0.003 : 0.012,
    );
  }
  for (let j = 0; j < 36; j++) {
    const u = j / 36,
      v = (j + 1) / 36;
    const a = curve(u),
      b = curve(v);
    const topA = a.add(V(0, w(u))),
      topB = b.add(V(0, w(v))),
      bottomA = a.subtract(V(0, w(u))),
      bottomB = b.subtract(V(0, w(v)));
    blade.vertex(topA, silver);
    blade.vertex(bottomA, iron);
    blade.vertex(topB, silver);
    blade.strip(blade.vertex(bottomB, iron), 2);
  }
  const grip = hilt.mesh(parent, "two handed grip", metal);
  const steel = blade.mesh(grip, "folded blade", metal);
  edge.mesh(steel, "katana edge", lit(s, "hot edge", "#ff6039"));
  grip.rotationQuaternion = Quaternion.Identity();
  return grip;
}
// The hilt runs through the palm along x and the wrist leaves towards z. The
// back of the hand faces y, so the right hand is the mirror of the left.
function glove(parent: TransformNode, metal: Material, sign: number) {
  const hand = new Forge(),
    at = (x: number, y = 0, z = 0) => V(x, y * sign, z);
  hand.rod(at(-0.182), at(0.182), 0.166, ink);
  // A plate over the back of the hand and a cuff that meets the forearm.
  hand.rod(at(-0.13, 0.13, 0.02), at(0.13, 0.13, 0.02), 0.085, slate);
  hand.rod(at(0, 0.07, 0.06), at(0, 0.06, 0.24), 0.135, ink, 0.118);
  for (let j = 0; j < 4; j++) {
    const k = -0.137 + 0.091 * j;
    hand.rod(at(k, 0.123, 0.076), at(k, 0.112, -0.139), 0.057, slate);
    hand.rod(at(k, 0.114, -0.14), at(k, -0.021, -0.178), 0.056, iron);
    hand.rod(at(k, -0.016, -0.178), at(k, -0.139, -0.057), 0.052, slate);
  }
  hand.rod(at(0.06, 0.05, 0.15), at(-0.1, -0.1, 0.12), 0.066, iron);
  hand.rod(at(-0.1, -0.1, 0.12), at(-0.17, -0.15, 0.01), 0.056, slate);
  const mesh = hand.mesh(parent, "gauntlet", metal);
  mesh.rotationQuaternion = Quaternion.Identity();
  return mesh;
}
// Bend a limb of two equal bones towards its pole.
function joint(a: Vector3, b: Vector3, bone: number, pole: Vector3) {
  const axis = b.subtract(a),
    half = axis.length() / 2;
  axis.normalize();
  const side = pole.subtract(axis.scale(Vector3.Dot(axis, pole))).normalize();
  return Vector3.Center(a, b).addInPlace(
    side.scaleInPlace(Math.sqrt(Math.max(0.012, bone * bone - half * half))),
  );
}

export const bones = { leg: 1.3, arm: 1.086 };
export const anchors = {
  hip: (sign: number) => V(0.317 * sign, 0, 0),
  shoulder: (sign: number) => V(0.706 * sign, 1.348, -0.039),
  // Right hand up against the guard, left hand at the very end of the hilt.
  fist: (sign: number) => V(sign < 0 ? -0.37 : 0.4, 0, 0),
  wrist: 0.22,
  ankle: 0.29,
};

const cuff = (sign: number, turn: Quaternion, at: Vector3) =>
  Vector3.TransformCoordinates(
    V(0, 0.06 * sign, anchors.wrist),
    Matrix.Compose(Vector3.One(), turn, at),
  );
// One arm holding the sword. The hilt lies across the palm and the hand rolls
// round it to meet the forearm, so the wrist stays as straight as it can.
export function grasp(
  sign: number,
  chestFrame: Matrix,
  hand: Vector3,
  hilt: Vector3,
  pole: readonly number[],
) {
  const from = Vector3.TransformCoordinates(anchors.shoulder(sign), chestFrame),
    out = Vector3.TransformNormal(V(pole[0], pole[1], pole[2]), chestFrame);
  // The shoulder follows the hand when the arm runs out.
  const pull = hand.subtract(from),
    far = pull.length();
  from.addInPlace(pull.scaleInPlace((clamp((far - 2.05) / 0.35) * 0.24) / far));
  const turn = Quaternion.Identity();
  let wrist = hand,
    elbow = joint(from, hand, bones.arm, out);
  // The hand moves the wrist, which moves the elbow. Three rounds settle it.
  for (let i = 0; i < 3; i++) {
    const arm = elbow.subtract(wrist).normalize(),
      along = Vector3.Dot(arm, hilt);
    // The heel of the palm always faces the forearm.
    const z = arm.subtract(hilt.scale(along)).normalize();
    Quaternion.RotationQuaternionFromAxisToRef(
      hilt,
      Vector3.Cross(z, hilt),
      z,
      turn,
    );
    // Then the hilt slants across the palm and the thumb side cocks.
    turn.multiplyInPlace(
      Quaternion.RotationAxis(Vector3.Up(), 0.6 * Math.sin(along * 1.3)),
    );
    wrist = cuff(sign, turn, hand);
    elbow = joint(from, wrist, bones.arm, out);
  }
  return { from, elbow, wrist, turn };
}

export function warrior(
  parent: TransformNode,
  metal: Material,
  tex: Texture,
  low: boolean,
) {
  const coat = mantle(parent, metal, low),
    { hips, chest } = torso(parent, metal),
    head = helmet(chest, metal, tex),
    grip = sword(parent, metal);
  const hipFrame = Matrix.Identity(),
    chestFrame = Matrix.Identity(),
    gripFrame = Matrix.Identity();
  const sides = [-1, 1].map((sign) => {
    const foot = new Forge();
    foot.loft(
      [
        [0, 0.281, 0.552, 0, -0.188],
        [0.103, 0.288, 0.559, 0, -0.19],
        [0.167, 0.272, 0.531, 0, -0.175],
        [0.363, 0.226, 0.276],
        [0.414, 0.192, 0.201],
      ],
      iron,
      12,
    );
    foot.loft(
      [
        [0.016, 0.287, 0.555, 0, -0.19],
        [0.074, 0.297, 0.571, 0, -0.19],
      ],
      slate,
      12,
    );
    for (let i = 0; i < 4; i++) {
      const z = -0.589 + i * 0.121,
        y = 0.17 + i * 0.043;
      foot.rod(V(-0.228, y, z), V(0.228, y, z), 0.039, slate);
    }
    const boot = foot.mesh(parent, "sabatons", metal),
      hand = glove(parent, metal, sign);
    const upper = limb(parent, metal, false, true),
      lower = limb(parent, metal, false, false),
      thigh = limb(parent, metal, true, true),
      calf = limb(parent, metal, true, false);
    const hip = anchors.hip(sign),
      hold = anchors.fist(sign);
    const step = ([x, z, yaw, rise, pitch]: number[], facing: number) => {
      // Lift the heel over the ball of the foot, not through the ground.
      const heel = 0.6 * Math.sin(Math.max(0, -pitch));
      boot.position.set(x, rise + heel, z);
      boot.rotation.set(pitch, yaw, 0);
      const shin = Matrix.RotationYawPitchRoll(yaw, pitch, 0);
      const ankle = Vector3.TransformCoordinates(
        V(0, anchors.ankle, 0),
        shin,
      ).addInPlace(boot.position);
      const pelvis = Vector3.TransformCoordinates(hip, hipFrame);
      // Knees track the toes, opened a little by the stance.
      const pole = V(
        -Math.sin(yaw) - 0.55 * Math.sin(facing) + 0.42 * sign,
        0.25,
        -Math.cos(yaw) - 0.55 * Math.cos(facing),
      );
      const knee = joint(pelvis, ankle, bones.leg, pole);
      thigh(pelvis, knee);
      calf(knee, ankle);
    };
    const reach = (pole: readonly number[], free: number, swing: number) => {
      const palm = Vector3.TransformCoordinates(hold, gripFrame),
        along = Vector3.TransformNormal(V(1), gripFrame);
      if (free > 0) {
        // The open side drops to the hip and hangs with the weight of the arm.
        const rest = Vector3.TransformCoordinates(
          V(0.98 * sign, -0.3 + 0.03 * swing, -0.3 + 0.05 * swing),
          chestFrame,
        );
        rest.y -= 0.16 * Math.sin(Math.PI * free);
        const loose = Vector3.TransformNormal(
          V(0.15 * sign, -0.3, 0.94),
          chestFrame,
        );
        Vector3.LerpToRef(palm, rest, free, palm);
        Vector3.LerpToRef(along, loose, free, along);
        along.normalize();
      }
      const { from, elbow, wrist, turn } = grasp(
        sign,
        chestFrame,
        palm,
        along,
        pole,
      );
      hand.position.copyFrom(palm);
      hand.rotationQuaternion!.copyFrom(turn);
      const hinge = Vector3.Cross(
        wrist.subtract(from),
        elbow.subtract(from),
      ).normalize();
      upper(from, elbow, hinge);
      lower(elbow, wrist, hinge);
    };
    return { step, reach };
  });
  const one = Vector3.One();
  return (t: number, { pose, past }: Slash) => {
    const { hips: h, chest: c, gaze, feet, release } = bodyAt(pose);
    // Breath settles while he moves and returns whenever he waits.
    const rush = clamp(Math.abs(pose - past(60)) / 45);
    const lift = 0.026 * Math.sin(t * 1.9) * (1 - rush),
      swing = Math.sin(t * 1.25);
    hips.position.set(h[0], h[1] + lift, h[2]);
    hips.rotation.set(h[4], h[3], h[5]);
    const pitch = c[1] + 0.012 * Math.sin(t * 1.9 + 0.6);
    const { pelvis, ribs } = posture(
      [h[0], h[1] + lift, h[2], h[3], h[4], h[5]],
      [c[0], pitch, c[2]],
    );
    hipFrame.copyFrom(pelvis);
    chestFrame.copyFrom(ribs);
    chest.position.copyFrom(ribs.getTranslation());
    chest.rotation.set(pitch, c[0], c[2]);
    head.rotation.set(
      gaze[1] - pitch * 0.7,
      Math.max(-1.15, Math.min(1.15, gaze[0] - c[0])),
      -c[2] * 0.6 - 0.03,
    );
    const { at, aim, edge } = swordAt(pose);
    const x = aim.scale(-1),
      y = edge.scale(-1);
    grip.position.set(at.x, at.y + lift, at.z);
    Quaternion.RotationQuaternionFromAxisToRef(
      x,
      y,
      Vector3.Cross(x, y),
      grip.rotationQuaternion!,
    );
    Matrix.ComposeToRef(
      one,
      grip.rotationQuaternion!,
      grip.position,
      gripFrame,
    );
    const poles = elbows(pose);
    sides.forEach(({ step, reach }, i) => {
      step(feet[i], h[3]);
      reach(poles[i], i ? release : 0, swing);
    });
    coat(t, past, lift);
    return lift;
  };
}
