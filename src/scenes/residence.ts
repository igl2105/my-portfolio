import { parts } from "../data/sattva";
import {
  C,
  V,
  Mesh,
  VertexData,
  DynamicTexture,
  Texture,
  group,
  box,
  lit,
  matte,
  flare,
  random,
  ball,
  Matrix,
  smooth,
  type Frame,
  type Scene,
} from "../engine/tools";

// The original builder batches faces by material. Keep those boundaries so
// the shell, roof, window assemblies and ground floor remain independent.
export function residence(
  s: Scene,
  tex: Texture,
  data: ArrayBuffer,
  low: boolean,
) {
  const pivot = group(s, "Sattva Homes", 3.03, 0, 102.3);
  const site = group(s, "turntable", 0, 0, 0);
  site.parent = pivot;
  const lid = group(s, "roof assembly", 0, 0, 0);
  lid.parent = site;
  const roofParts = new Set([
    "roof",
    "roofCap",
    "soffit",
    "gutter",
    "fascia",
    "flashing",
    "interiorCeil",
  ]);
  const paint = (name: string, hex: string, glow = 0.25, gloss = 0.14) => {
    const m = matte(s, name, hex, gloss);
    m.emissiveColor = C(hex).scale(glow);
    m.backFaceCulling = false;
    return m;
  };
  function finishMap(kind: string) {
    const img = new DynamicTexture(kind, 256, s, true),
      ctx = img.getContext();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) {
      const x = i * 16;
      if (kind === "brick") {
        ctx.fillStyle = "#bbbbbb";
        ctx.fillRect(0, x, 256, 1.4);
        for (let j = 0; j < 4; j++)
          ctx.fillRect(64 * j + (i % 2) * 32, x, 1.5, 16);
      } else {
        ctx.fillStyle = "#696969";
        ctx.fillRect(x, 0, 3, 256);
        ctx.fillStyle = "#bbb";
        ctx.fillRect(x + 3, 0, 2, 256);
      }
    }
    img.uScale = kind === "brick" ? 0.68 : kind === "garage" ? 1.6 : 0.32;
    img.vScale = 0.68;
    img.update();
    return img;
  }
  const roof = paint("standing seam", "#445162", 0.22, 0.06),
    wall = paint("masonry", "#ded4be"),
    trim = paint("trim", "#efdfc1", 0.37),
    garage = paint("battens", "#b87b48", 0.36);
  roof.diffuseTexture = finishMap("metal");
  wall.diffuseTexture = finishMap("brick");
  garage.diffuseTexture = finishMap("garage");
  const steel = paint("powdercoat", "#252328", 0.15, 0.24),
    timber = paint("walnut", "#a16847", 0.38),
    stone = paint("stone", "#888583"),
    plaster = paint("plaster", "#fff1d8", 0.34),
    glass = paint("warm interior", "#ebb271", 0.88, 0.4);
  const materials: Record<string, typeof steel> = {
    roof,
    roofCap: roof,
    garage,
    render: trim,
    bricks: wall,
    fascia: trim,
    soffit: plaster,
    glass,
    glassFrosted: glass,
    porchTile: stone,
    driveway: stone,
    interiorFloor: timber,
    interiorWall: plaster,
    carpet: stone,
    tileWet: trim,
    cabinetryWood: timber,
  };
  let cursor = 0;
  for (const [key, n, k] of parts) {
    const d = new VertexData(),
      m = new Mesh("Sattva " + key, s);
    d.positions = Float32Array.from(
      new Int16Array(data, cursor, n * 3),
      (v) => v / 1600,
    );
    cursor += n * 6;
    d.uvs = Float32Array.from(
      new Int16Array(data, cursor, n * 2),
      (v) => v / 1000,
    );
    cursor += n * 4;
    d.indices = new Uint16Array(data, cursor, k);
    cursor += 2 * k;
    d.normals = Float32Array.from(
      new Int8Array(data, cursor, n * 3),
      (v) => v / 127,
    );
    cursor += 3 * n + (n % 2);
    d.applyToMesh(m);
    m.parent = roofParts.has(key) ? lid : site;
    m.material = materials[key] ?? steel;
    m.isPickable = false;
  }
  // Landscape, light fittings and base for the presentation model.
  const lawn = paint("sage", "#383e29", 0.18, 0.02),
    brass = lit(s, "brass edge", "#d69d63"),
    mist = paint("aggregate", "#87827b", 0.14, 0.02);
  box(site, steel, 0, -0.51, -0.64, 15.4, 0.7, 28.9);
  box(site, brass, 0, -0.31, -0.64, 15.43, 0.044, 28.93);
  box(site, lawn, 0, -0.12, -0.64, 15.24, 0.2, 28.74);
  box(site, stone, 0, -0.06, 0, 12.1, 0.12, 24.4);
  box(site, mist, -2.9, 0.01, -12.33, 5.16, 0.048, 5.35);
  for (let j = 0; j < 5; j++)
    box(site, mist, 1.24, 0.015, -12.28 - j * 0.59, 1.86, 0.065, 0.51);
  box(site, timber, 0.75, 1.17, -9.48, 1.14, 2.34, 0.08);
  box(site, brass, 1.18, 1.24, -9.56, 0.05, 0.78, 0.06);
  for (const [x, z] of [
    [0.125, -12.28],
    [-5.54, -9.84],
    [2.34, -14.48],
    [5.3, -12.48],
    [-5.93, -14.48],
  ]) {
    const y = z < -12.4 ? 0.36 : 1.85;
    box(site, steel, x, y * 0.5, z, 0.105, y, 0.12);
    box(site, glass, x, y, z, 0.115, 0.15, 0.13);
    const lamp = flare(site, tex, x, y, z - 0.17, 2.4, 2.7, "#ffb245", 0.95);
    // The light must rotate with its fixture under both turntable pivots.
    for (const plane of lamp.getBindedMeshes())
      plane.billboardMode = Mesh.BILLBOARDMODE_NONE;
  }
  const leaf = ball(
    site,
    paint("olive", "#7e8047", 0.12, 0.03),
    0,
    0,
    0,
    1,
    1,
    1,
    4,
  );
  const rand = random(7331);
  const foliage = [];
  for (const [x, z, h] of [
    [5.8, -12.7, 2.7],
    [4.9, -13.36, 1.86],
    [6.71, 7, 3.35],
    [-6.52, -8.3, 2.5],
    [-4.56, 12.58, 2.32],
    [6.42, -0.32, 2.6],
    [-6.57, 6.4, 3.46],
  ]) {
    box(site, timber, x, h / 2, z, 0.106, h, 0.095);
    for (let i = 0; i < (low ? 38 : 87); i++) {
      const a = 6.28 * rand(),
        r = Math.sqrt(rand()) * 0.36 * h,
        b = rand() * 2 - 1;
      const size = 0.16 + rand() * 0.53;
      foliage.push(
        ...Matrix.Scaling(size, size * 1.1, size)
          .setTranslation(
            V(x + Math.cos(a) * r, h + b * 0.67, z + Math.sin(a) * r),
          )
          .asArray(),
      );
    }
  }
  leaf.thinInstanceSetBuffer("matrix", new Float32Array(foliage), 16);
  const palettes = [
    ["#292f3a", "#c6b79d", "#f1ddbf", "#b87843"],
    ["#64392c", "#ab5037", "#dfb684", "#704735"],
    ["#222630", "#41414a", "#9d999b", "#343036"],
  ].map((row) => row.map(C));
  const mats = [roof, wall, trim, garage];
  const horizon = group(s, "evening glow", 3, 0.9, 106);
  flare(horizon, tex, 0, 0, 0, 19, 12, "#d48a53", 0.77);
  let opening = 0,
    angle = 0;
  return ({ p, t, dt, view, portrait }: Frame) => {
    const visible = p > 0.641 && p < 0.915;
    pivot.setEnabled(visible);
    horizon.setEnabled(visible);
    if (!visible) return;
    const slide = smooth(0.832, 0.886, p);
    const ease = 1 - Math.exp(-dt * 6.5);
    opening += (Number(view.plan) - opening) * ease;
    angle += ((view.turn * Math.PI) / 2 - angle) * ease;
    mats.forEach((m, i) => {
      const c = palettes[view.finish][i];
      m.diffuseColor.set(
        m.diffuseColor.r + (c.r - m.diffuseColor.r) * ease,
        m.diffuseColor.g + (c.g - m.diffuseColor.g) * ease,
        m.diffuseColor.b + (c.b - m.diffuseColor.b) * ease,
      );
      m.emissiveColor.copyFrom(m.diffuseColor).scaleInPlace(i < 2 ? 0.19 : 0.3);
    });
    lid.position.y = opening * 8;
    lid.scaling.setAll(1 - smooth(0.1, 0.8, opening));
    lid.setEnabled(opening < 0.8);
    pivot.position.set(
      3.13 + slide * 6 - portrait * 0.39,
      0.035 + portrait * 0.34 + Math.sin(t * 0.54) * 0.046 - slide * 2,
      102.3,
    );
    pivot.rotation.y = 0.28 - portrait * 0.09;
    pivot.rotation.x = -0.11 - opening * 1.073;
    site.rotation.y =
      angle +
      0.38 +
      0.095 * Math.sin(t * 0.32) +
      (p - 0.791) * 5 +
      opening * 0.74;
    const sideView = Math.sin(angle) ** 2;
    pivot.scaling.setAll(
      (0.236 - portrait * 0.048) * (1 - opening * 0.095 - sideView * 0.13),
    );
  };
}
