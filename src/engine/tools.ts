import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { Scene } from "@babylonjs/core/scene";
import type { Material } from "@babylonjs/core/Materials/material";
import "@babylonjs/core/Meshes/thinInstanceMesh";
import "@babylonjs/core/Meshes/instancedMesh";
export {
  Mesh,
  Matrix,
  Vector3,
  Color3,
  TransformNode,
  Texture,
  VertexData,
  CreateBox,
  CreatePlane,
  CreateSphere,
  StandardMaterial,
  DynamicTexture,
};
export type { Scene, Material };
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const C = (hex: string) => Color3.FromHexString(hex);
export const mix = (x: number, y: number, t: number) => x + (y - x) * t;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function smooth(a: number, b: number, x: number) {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}
export function random(seed: number) {
  return () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
}
export function matte(scene: Scene, name: string, hex: string, shine = 0.15) {
  const mat = new StandardMaterial(name, scene);
  mat.diffuseColor = C(hex);
  mat.specularColor = C("#ffffff").scale(shine);
  mat.specularPower = 28;
  return mat;
}
export function lit(scene: Scene, name: string, hex: string) {
  const m = matte(scene, name, hex, 0);
  m.disableLighting = true;
  m.emissiveColor = C(hex);
  return m;
}
export function group(s: Scene, name: string, x: number, y: number, z: number) {
  const g = new TransformNode(name, s);
  g.position.set(x, y, z);
  return g;
}
export function place<T extends TransformNode>(
  obj: T,
  parent: TransformNode,
  x = 0,
  y = 0,
  z = 0,
) {
  obj.parent = parent;
  obj.position.set(x, y, z);
  return obj;
}
export function ball(
  parent: TransformNode,
  mat: Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
  segments = 12,
) {
  const mesh = place(
    CreateSphere(
      mat.name,
      { diameterX: w, diameterY: h, diameterZ: d, segments },
      parent.getScene(),
    ),
    parent,
    x,
    y,
    z,
  );
  mesh.material = mat;
  return mesh;
}
export function box(
  parent: TransformNode,
  mat: Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const mesh = place(
    CreateBox(mat.name, { width: w, height: h, depth: d }, parent.getScene()),
    parent,
    x,
    y,
    z,
  );
  mesh.material = mat;
  return mesh;
}
export function softTexture(s: Scene) {
  const tex = new DynamicTexture("soft light", 128, s, false);
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [p, a] of [
    [0, 1],
    [0.05, 0.85],
    [0.17, 0.38],
    [0.34, 0.15],
    [0.63, 0.045],
    [1, 0],
  ])
    g.addColorStop(p, `rgba(255,255,255,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  tex.hasAlpha = true;
  tex.update();
  return tex;
}
export function flare(
  parent: TransformNode,
  tex: Texture,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  color: string,
  alpha: number,
  billboard = true,
) {
  const s = parent.getScene();
  const mesh = place(
    CreatePlane("bloom", { width: w, height: h }, s),
    parent,
    x,
    y,
    z,
  );
  if (billboard) mesh.billboardMode = Mesh.BILLBOARDMODE_ALL;
  const m = lit(s, "halo", color);
  m.opacityTexture = tex;
  m.alphaMode = 1;
  m.alpha = alpha;
  m.disableDepthWrite = true;
  m.backFaceCulling = false;
  mesh.material = m;
  return m;
}
export function surface(
  parent: TransformNode,
  name: string,
  positions: number[],
  indices: number[],
  mat: Material,
  uv?: number[],
) {
  const data = new VertexData();
  const normals: number[] = [];
  VertexData.ComputeNormals(positions, indices, normals);
  data.positions = positions;
  data.indices = indices;
  data.normals = normals;
  if (uv) data.uvs = uv;
  const mesh = place(new Mesh(name, parent.getScene()), parent);
  data.applyToMesh(mesh);
  mesh.material = mat;
  return mesh;
}

export type ViewOptions = {
  finish: number;
  plan: boolean;
  turn: number;
  service: number;
};
export type Frame = {
  view: ViewOptions;
  p: number;
  t: number;
  dt: number;
  beat: number;
  portrait: number;
  speed: number;
  step: number;
};
export type Animate = (frame: Frame) => void;
