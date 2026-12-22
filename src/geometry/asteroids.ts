import { IcoSphereBlock } from "@babylonjs/core/Meshes/Node/Blocks/Sources/icoSphereBlock";
import { GeometryOutputBlock } from "@babylonjs/core/Meshes/Node/Blocks/geometryOutputBlock";
import { NodeGeometry } from "@babylonjs/core/Meshes/Node/nodeGeometry";
import { Quaternion } from "@babylonjs/core/Maths/math.vector";
import {
  C,
  Matrix,
  V,
  Vector3,
  VertexData,
  Texture,
  group,
  matte,
  place,
  random,
  type Scene,
  type Frame,
  type TransformNode,
  type Material,
} from "../engine/tools";

function rock(
  root: TransformNode,
  mat: Material,
  detail: number,
  seed: number,
) {
  const geo = new NodeGeometry("basalt");
  const src = new IcoSphereBlock("base");
  src.subdivisions.value = detail;
  src.radius.value = 1;
  const out = new GeometryOutputBlock("stone");
  src.geometry.connectTo(out.geometry);
  geo.outputBlock = out;
  geo.build();
  const m = place(geo.createMesh("asteroid", root.getScene())!, root);
  geo.dispose();
  const pos = m.getVerticesData("position")!,
    normals = m.getVerticesData("normal")!,
    uv = m.getVerticesData("uv")!;
  const rand = random(seed * 1111);
  const axes = Array.from({ length: 26 }, () =>
    V(rand() - 0.5, rand() - 0.5, rand() - 0.5)
      .normalize()
      .scale(4 + rand() * 7),
  );
  const v = V();
  for (let i = 0; i < pos.length; i += 3) {
    v.set(pos[i], pos[i + 1], pos[i + 2]).normalize();
    let r = 1;
    for (let j = 0; j < axes.length; j++) {
      const scale = 1.65 ** Math.floor(j / 4);
      r +=
        (0.027 / scale ** 0.94) *
        Math.sin(Vector3.Dot(v, axes[j]) * scale + seed + j);
    }
    const power = 3.1;
    r /= Math.pow(
      Math.abs(v.x) ** power + Math.abs(v.y) ** power + Math.abs(v.z) ** power,
      1 / power,
    );
    pos[i] = v.x * r;
    pos[i + 1] = v.y * r;
    pos[i + 2] = v.z * r;
    // An icosphere is split at face boundaries. Unwrap each triangle locally.
    let u = Math.atan2(v.x, v.z) / Math.PI / 2 + 0.5;
    const k = (i / 3) * 2;
    if (i % 9 !== 0) u += Math.round(uv[k - 2] - u);
    uv[k] = u;
    uv[k + 1] = Math.asin(v.y) / Math.PI + 0.5;
  }
  VertexData.ComputeNormals(pos, m.getIndices()!, normals);
  if (detail > 5) {
    const grouped = new Map<string, Vector3>();
    for (let i = 0; i < pos.length; i += 3) {
      const key = [pos[i], pos[i + 1], pos[i + 2]]
        .map((c) => c.toFixed(4))
        .join(",");
      const normal = grouped.get(key) ?? V();
      grouped.set(
        key,
        normal.addInPlaceFromFloats(normals[i], normals[i + 1], normals[i + 2]),
      );
    }
    for (let i = 0; i < pos.length; i += 3) {
      const key = [pos[i], pos[i + 1], pos[i + 2]]
        .map((c) => c.toFixed(4))
        .join(",");
      const n = grouped.get(key)!.normalizeToNew();
      normals[i] = n.x * 0.74 + normals[i] * 0.26;
      normals[i + 1] = n.y * 0.74 + normals[i + 1] * 0.26;
      normals[i + 2] = n.z * 0.74 + normals[i + 2] * 0.26;
    }
  }
  m.setVerticesData("position", pos);
  m.setVerticesData("normal", normals);
  m.setVerticesData("uv", uv);
  m.material = mat;
  return m;
}
export function belt(s: Scene, low: boolean) {
  const root = group(s, "orbit", 0, 0, 0);
  const mat = matte(s, "fractured rock", "#848287", 0.025);
  const tex = new Texture("/images/basalt.webp", s);
  tex.uScale = 2.7;
  tex.vScale = 1.48;
  tex.wrapU = 2;
  tex.wrapV = 2;
  mat.diffuseTexture = tex;
  mat.specularPower = 9;
  mat.specularTexture = tex;
  mat.ambientColor = C("#272538");
  const rand = random(31);
  const map = [
    [2.8, 0.47, 9.45, 1.86, 1.96, 1.76],
    [-5.5, 3.87, 8.1, 0.96, 0.8, 1],
    [5.68, -2.35, 6.35, 1.17, 0.96, 0.88],
    [5.8, 2.65, 9, 0.41, 0.48, 0.39],
    [-0.6, 2.94, 10, 0.41, 0.54, 0.48],
    [0.73, -1.61, 7.7, 0.33, 0.28, 0.29],
    [9, -0.1, 13.8, 0.98, 0.8, 1],
    [-6, -2.5, 6, 0.98, 1.12, 1.14],
    [2.6, 4.45, 8, 1.02, 0.64, 0.8],
    [-6.6, -3.4, 14, 0.75, 0.59, 0.77],
    [-4, 1.1, 17, 0.75, 0.86, 0.7],
  ];
  const rocks = map.map(([x, y, z, w, h, d], i) => {
    const m = rock(
      root,
      mat,
      i === 0 ? (low ? 36 : 54) : i < 3 ? 17 : 9,
      i + 3,
    );
    m.position.set(x, y, z);
    m.scaling.set(w, h, d);
    m.rotation.set(rand() * 3, rand() * 3, rand() * 4);
    return m;
  });
  const debris = rock(root, mat, 2, 11);
  const buf = new Float32Array((low ? 220 : 450) * 16);
  for (let i = 0; i < buf.length; i += 16) {
    const a = rand() * Math.PI * 2,
      r = 2.38 + rand() ** 1.5 * 8;
    const k = 0.018 + rand() ** 5 * 0.21;
    const x = 2.7 + r * Math.cos(a),
      y = 0.55 + r * Math.sin(a) * 0.68;
    Matrix.Compose(
      V(k, k * (0.55 + rand()), k * 1.31),
      Quaternion.RotationYawPitchRoll(a, rand() * 6, rand() * 6),
      V(x, y + 0.42 * (x - 2.7), 8 + rand() * 11),
    ).copyToArray(buf, i);
  }
  debris.thinInstanceSetBuffer("matrix", buf, 16);
  return ({ p, t, dt }: Frame) => {
    root.setEnabled(p < 0.151);
    if (p >= 0.151) return;
    rocks.forEach((m, i) => {
      m.rotation.y += dt * (i ? 0.034 : 0.019);
      m.rotation.z += dt * (i % 2 ? -0.02 : 0.014);
      m.position.y = map[i][1] + Math.sin(t * 0.39 + i) * 0.065;
    });
  };
}
