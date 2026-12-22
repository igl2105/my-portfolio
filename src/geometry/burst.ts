import {
  Matrix,
  Mesh,
  V,
  Vector3,
  VertexData,
  clamp,
  flare,
  lit,
  place,
  random,
  smooth,
  surface,
  type Material,
  type Texture,
  type TransformNode,
} from "../engine/tools";
import { Quaternion } from "@babylonjs/core/Maths/math.vector";
import { cube, sink, slope } from "./kata";
import { Forge, iron, slate } from "./forge";

const tilt = Math.atan(slope);
const along = V(Math.cos(tilt), Math.sin(tilt), 0);
const face = -cube.d;

// Every spark is thrown once and then only aged, so the spray looks the same
// at any frame rate and rewinds cleanly.
function sparks(parent: TransformNode, low: boolean) {
  const count = low ? 150 : 330,
    rand = random(4177);
  const list = Array.from({ length: count }, (_, i) => {
    // Most leave with the blade along the seam, some burst straight out, and
    // the rest keep dripping from the glowing edge until the halves part.
    const kind = i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2;
    const s = (rand() * 2 - 1) * cube.r * 0.98,
      side = rand() < 0.62 ? -1 : 1;
    const spread = () => (rand() - 0.5) * 2;
    const speed = kind === 2 ? 0.4 + rand() * 1.5 : 2.5 + 9 * rand() ** 1.6;
    const out =
      kind === 0
        ? along
            .scale(side)
            .addInPlaceFromFloats(
              spread() * 0.34,
              spread() * 0.34,
              -0.3 * rand(),
            )
        : V(spread(), spread() + 0.15, -0.75 * rand());
    return {
      from: V(s, sink + s * slope, face - 0.03),
      velocity: out.normalize().scaleInPlace(speed),
      delay: kind === 2 ? 40 + rand() * 1150 : rand() * 46,
      life: kind === 2 ? 500 + rand() * 900 : 420 + 2300 * rand() ** 2,
      drag: 2.3 + rand() * 2.4,
      width: 0.006 + 0.01 * rand(),
      wander: rand() * 6.28,
    };
  });
  const xyz = new Float32Array(count * 12),
    rgba = new Float32Array(count * 16),
    indices: number[] = [];
  for (let i = 0; i < count; i++)
    indices.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 3, i * 4);
  const mesh = place(new Mesh("sparks", parent.getScene()), parent),
    data = new VertexData();
  data.positions = xyz;
  data.colors = rgba;
  data.indices = indices;
  data.applyToMesh(mesh, true);
  const mat = lit(parent.getScene(), "spark", "#ffffff");
  mat.backFaceCulling = false;
  mat.disableDepthWrite = true;
  mat.alphaMode = 1;
  mesh.material = mat;
  mesh.hasVertexAlpha = true;
  mesh.applyFog = false;
  mesh.alwaysSelectAsActiveMesh = true;
  mesh.isPickable = false;
  return (since: number, eye: Vector3, warmup: boolean) => {
    mesh.setEnabled(warmup || (since > 0 && since < 2900));
    if (!mesh.isEnabled()) return;
    list.forEach((spark, i) => {
      const age = since - spark.delay,
        u = age / spark.life,
        sec = age / 1000;
      const on = age > 0 && u < 1;
      const decay = Math.exp(-spark.drag * Math.max(0, sec)),
        gone = (1 - decay) / spark.drag;
      const { from, velocity: v } = spark;
      const x = from.x + v.x * gone + 0.13 * sec * Math.sin(spark.wander + sec),
        y = from.y + v.y * gone - 0.34 * sec * sec,
        z = from.z + v.z * gone;
      const vx = v.x * decay,
        vy = v.y * decay - 0.68 * sec,
        vz = v.z * decay;
      const pace = Math.hypot(vx, vy, vz) || 1,
        tail = on ? Math.min(0.66, 0.085 + pace * 0.05) / pace : 0;
      // Widen across the line of sight.
      let nx = vy * (z - eye.z) - vz * (y - eye.y),
        ny = vz * (x - eye.x) - vx * (z - eye.z),
        nz = vx * (y - eye.y) - vy * (x - eye.x);
      const wide = on ? spark.width / (Math.hypot(nx, ny, nz) || 1) : 0;
      nx *= wide;
      ny *= wide;
      nz *= wide;
      const k = i * 12;
      xyz[k] = x + nx;
      xyz[k + 1] = y + ny;
      xyz[k + 2] = z + nz;
      xyz[k + 3] = x - nx;
      xyz[k + 4] = y - ny;
      xyz[k + 5] = z - nz;
      xyz[k + 6] = x - vx * tail - nx * 0.2;
      xyz[k + 7] = y - vy * tail - ny * 0.2;
      xyz[k + 8] = z - vz * tail - nz * 0.2;
      xyz[k + 9] = x - vx * tail + nx * 0.2;
      xyz[k + 10] = y - vy * tail + ny * 0.2;
      xyz[k + 11] = z - vz * tail + nz * 0.2;
      const heat = on ? 1 - u : 0,
        flicker = 0.78 + 0.22 * Math.sin(sec * 43 + spark.wander);
      for (let n = 0; n < 4; n++) {
        const c = i * 16 + n * 4;
        rgba[c] = 1;
        rgba[c + 1] = 0.13 + 0.62 * heat ** 3;
        rgba[c + 2] = 0.07 + 0.48 * heat ** 4;
        rgba[c + 3] = heat ** 0.6 * flicker * (n < 2 ? 1 : 0.15);
      }
    });
    mesh.updateVerticesData("position", xyz);
    mesh.updateVerticesData("color", rgba);
  };
}

// Two sets of long arcs that swap for a few frames around the hit.
function bolts(parent: TransformNode) {
  const rand = random(98),
    scene = parent.getScene();
  const layers = [
    ["#ffd9cc", 1, 0.9],
    ["#ff2a18", 6, 0.34],
  ].map(([color, wide, strength]) => {
    const mat = lit(scene, "arc", color as string);
    mat.backFaceCulling = false;
    mat.disableDepthWrite = true;
    mat.alphaMode = 1;
    return { mat, wide: wide as number, strength: strength as number };
  });
  const sets = [0, 1].map((set) => {
    const lines: { at: Vector3; w: number }[][] = [];
    const ray = (at: Vector3, angle: number, length: number, w: number) => {
      const steps = Math.max(5, Math.round(length * 3.4)),
        line = [{ at, w }];
      lines.push(line);
      for (let i = 1; i <= steps; i++) {
        const heading = angle + (rand() - 0.5) * (i % 2 ? 1.5 : 0.7);
        at = at.add(
          V(Math.cos(heading), Math.sin(heading), 0).scaleInPlace(
            length / steps,
          ),
        );
        line.push({ at, w: w * (1 - 0.85 * (i / steps)) });
        if (length > 2.4 && i === 4)
          ray(at, angle + (rand() < 0.5 ? -0.7 : 0.7), length * 0.4, w * 0.55);
      }
    };
    for (const angle of [0.95, 2.35, 2.95, 3.6, 4.35])
      ray(
        V(0, sink, face - 0.14),
        angle + set * 0.24 + (rand() - 0.5) * 0.3,
        2.5 + rand() * 1.9,
        0.017,
      );
    return layers.map(({ mat, wide }) => {
      const pos: number[] = [],
        idx: number[] = [];
      for (const line of lines)
        line.forEach(({ at, w }, i) => {
          const a = line[Math.max(0, i - 1)].at,
            b = line[Math.min(line.length - 1, i + 1)].at,
            l = w * wide * (1 / Math.hypot(b.x - a.x, b.y - a.y)),
            nx = (a.y - b.y) * l,
            ny = (b.x - a.x) * l;
          pos.push(at.x + nx, at.y + ny, at.z, at.x - nx, at.y - ny, at.z);
          const k = pos.length / 3 - 2;
          if (i) idx.push(k - 2, k - 1, k, k, k - 1, k + 1);
        });
      const mesh = surface(parent, "discharge", pos, idx, mat);
      mesh.applyFog = false;
      return mesh;
    });
  });
  return (since: number, warmup: boolean) => {
    const live = since > 0 && since < 170;
    sets.forEach((pair, i) =>
      pair.forEach((mesh) =>
        mesh.setEnabled(warmup || (live && Math.floor(since / 52) % 2 === i)),
      ),
    );
    for (const { mat, strength } of layers)
      mat.alpha = live ? strength * (1 - 0.75 * smooth(50, 170, since)) : 0;
  };
}

// Chips of the casing hang in the opening between the halves.
function debris(parent: TransformNode, metal: Material, low: boolean) {
  const count = low ? 16 : 34,
    rand = random(613),
    shell = new Forge();
  const chips = Array.from({ length: count }, () => {
    const size = 0.022 + 0.085 * rand() ** 2.4,
      tint = [iron, iron, slate][Math.floor(rand() * 3)];
    const p = [
      V(-1, -0.6, -0.5),
      V(1.1, -0.5, -0.3),
      V(0.1, 0.9, -0.2),
      V(0.1, -0.1, 0.9),
    ].map((v) =>
      v
        .addInPlaceFromFloats(rand() * 0.8, rand() * 0.6, rand() * 0.5)
        .scaleInPlace(size),
    );
    const start = shell.positions.length;
    shell.panel([p[0], p[2], p[1]], p[3], tint);
    shell.panel([p[0], p[1]], p[2], tint);
    const s = (rand() * 2 - 1) * cube.r * 0.95;
    return {
      start,
      end: shell.positions.length,
      from: V(s, sink + s * slope, (rand() * 2 - 1.1) * cube.d),
      velocity: V(
        0.2 + 1.1 * rand(),
        (rand() - 0.42) * 1.7,
        -0.2 - 0.9 * rand(),
      ),
      spin: V(rand() - 0.5, rand() - 0.5, rand() - 0.5).scaleInPlace(7),
    };
  });
  const mesh = shell.mesh(parent, "casing chips", metal);
  const rest = Float32Array.from(shell.positions),
    xyz = Float32Array.from(rest),
    still = Float32Array.from(mesh.getVerticesData("normal")!),
    nor = Float32Array.from(still);
  mesh.setVerticesData("position", xyz, true);
  mesh.setVerticesData("normal", nor, true);
  mesh.alwaysSelectAsActiveMesh = true;
  const m = Matrix.Identity(),
    q = new Quaternion(),
    one = Vector3.One(),
    v = V();
  return (age: number, warmup: boolean) => {
    mesh.setEnabled(warmup || age > 0);
    if (!mesh.isEnabled()) return;
    const sec = Math.max(0, age) / 1000,
      drift = (1 - Math.exp(-2.1 * sec)) / 2.1 + sec * 0.06;
    for (const { start, end, from, velocity, spin } of chips) {
      Quaternion.RotationYawPitchRollToRef(
        spin.x * drift * 2,
        spin.y * drift * 2,
        spin.z * drift * 2,
        q,
      );
      Matrix.ComposeToRef(one, q, velocity.scale(drift).addInPlace(from), m);
      for (let i = start; i < end; i += 3) {
        Vector3.TransformCoordinatesFromFloatsToRef(
          rest[i],
          rest[i + 1],
          rest[i + 2],
          m,
          v,
        );
        v.toArray(xyz, i);
        Vector3.TransformNormalFromFloatsToRef(
          still[i],
          still[i + 1],
          still[i + 2],
          m,
          v,
        );
        v.toArray(nor, i);
      }
    }
    mesh.updateVerticesData("position", xyz);
    mesh.updateVerticesData("normal", nor);
  };
}

export function burst(
  block: TransformNode,
  metal: Material,
  tex: Texture,
  low: boolean,
) {
  const spray = sparks(block, low),
    arcs = bolts(block),
    chips = debris(block, metal, low);
  const z = face - 0.22;
  const core = flare(block, tex, 0, sink, z, 3.6, 3.6, "#fff1e4", 0),
    bloom = flare(block, tex, 0, sink, z, 13, 13, "#ff1c0c", 0),
    streak = flare(block, tex, 0, sink, z, 17, 0.42, "#ff5a40", 0);
  // Returns how strongly the hit lights everything around it.
  return (
    since: number,
    opened: number,
    silent: boolean,
    eye: Vector3,
    warmup: boolean,
  ) => {
    const age = silent ? -1000 : since;
    const rising = smooth(-22, 4, age),
      flash = rising * Math.exp(-Math.max(0, age - 70) / 95);
    core.alpha = clamp(flash * 1.2);
    bloom.alpha = 0.85 * flash;
    streak.alpha = clamp(flash * 1.1);
    spray(age, eye, warmup);
    arcs(age, warmup);
    chips(opened, warmup);
    return flash;
  };
}
