import { CreateTube } from "@babylonjs/core/Meshes/Builders/tubeBuilder";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import {
  V,
  Texture,
  lit,
  place,
  group,
  flare,
  ball,
  smooth,
  surface,
  Vector3,
  type Scene,
  type Frame,
} from "../engine/tools";
import { wgsl, glsl } from "../shaders/earth";
import { processor } from "./processor";

export function studio(s: Scene, tex: Texture, low: boolean) {
  const cpu = processor(s, tex, low);
  const earth = group(s, "Gujarat · India", 2.94, 2.16, 152);
  const radius = 2.42,
    rad = Math.PI / 180;
  const at = (lat: number, lon: number, r = radius) => {
    const a = lat * rad,
      b = (lon - 72) * rad;
    return V(
      r * Math.cos(a) * Math.sin(b),
      r * Math.sin(a),
      -r * Math.cos(a) * Math.cos(b),
    );
  };
  const gpu = s.getEngine().isWebGPU;
  const material = new ShaderMaterial("Black Marble", s, gpu ? wgsl : glsl, {
    attributes: ["position", "uv"],
    uniforms: ["worldViewProjection", "world", "eye"],
    samplers: ["night"],
    shaderLanguage: gpu ? 1 : 0,
  });
  material.setTexture("night", new Texture("/images/night.webp", s));
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  const n = low ? 64 : 100;
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= 2 * n; i++) {
      const u = i / (2 * n),
        v = j / n;
      pos.push(...at(180 * v - 90, 360 * u - 180).asArray());
      uv.push(u, v);
      const k = j * (2 * n + 1) + i;
      if (i * j)
        idx.push(k - 2 * n - 2, k - 2 * n - 1, k, k - 2 * n - 2, k, k - 1);
    }
  surface(earth, "earth", pos, idx, material, uv);
  const warm = lit(s, "Gujarat beacon", "#fff3c7");
  const route = lit(s, "message routes", "#fb6339");
  const origin = at(22.7, 71.5);
  const beacon = ball(
    earth,
    warm,
    ...(origin.scale(1.013).asArray() as [number, number, number]),
    0.094,
  );
  const halo = group(s, "sunlit atmosphere", 3, 2, 153);
  flare(halo, tex, 0, 0, 0, 17, 17, "#4374d8", 0.75);
  flare(halo, tex, 1.51, 1.6, -0.4, 10, 10, "#ff6233", 0.97);
  const pin = group(s, "location pulse", 0, 0, 0);
  const glow = flare(pin, tex, 0, 0, 0, 1.42, 1.42, "#ff3911", 0.99);
  // Illustrative paths all share a single origin in Gujarat.
  const arcs = [
    [51.5, -0.1],
    [35.6, 139.7],
    [1.3, 103.8],
    [-33.9, 18.4],
    [25.2, 55.3],
    [-33.8, 151.2],
  ].map(([lat, lon], i) => {
    const end = at(lat, lon);
    const path = Array.from({ length: 61 }, (_, k) => {
      const u = k / 60;
      return Vector3.Lerp(origin, end, u)
        .normalize()
        .scale(
          radius +
            0.017 +
            (i === 4 ? 0.19 : 0.32 + i * 0.07) * Math.sin(Math.PI * u),
        );
    });
    const mesh = place(
      CreateTube(
        "connection",
        { path, radius: i % 2 === 0 ? 0.007 : 0.0045, tessellation: 5 },
        s,
      ),
      earth,
    );
    mesh.material = route;
    const spark = ball(earth, warm, 0, 0, 0, 0.043);
    ball(earth, route, 0, 0, 0, 0.048).position.copyFrom(path[60]);
    return { spark, path };
  });
  return (f: Frame) => {
    cpu(f);
    const { p, t, portrait: q, beat } = f;
    const active = p > 1.034 && p < 1.19;
    earth.setEnabled(active);
    halo.setEnabled(active);
    pin.setEnabled(active);
    if (!active) return;
    const entrance = 1 - smooth(1.048, 1.124, p),
      depart = smooth(1.135, 1.188, p);
    const scale = (1 - 0.29 * q) * smooth(1.034, 1.072, p);
    earth.scaling.setAll(Math.max(0.001, scale));
    earth.position.set(
      2.95 - 0.52 * q + depart * 5.9,
      2.16 + 0.4 * q - depart * 3.6,
      152.1,
    );
    earth.rotation.set(
      -0.35 + 0.075 * Math.sin(t * 0.22),
      0.24 -
        0.32 * q +
        0.16 * Math.sin(t * 0.21) -
        entrance * 1.12 +
        depart * 0.8,
      -0.17,
    );
    halo.position.copyFrom(earth.position);
    halo.position.z += 1.15;
    halo.scaling.setAll(scale);
    material.setVector3("eye", s.activeCamera!.position);
    beacon.scaling.setAll(1 + 0.16 * Math.sin(3 * t) + beat * 0.35);
    pin.position.copyFrom(
      Vector3.TransformCoordinates(
        beacon.position,
        earth.computeWorldMatrix(true),
      ),
    );
    glow.alpha = 0.74 + 0.22 * Math.sin(t * 3);
    arcs.forEach(({ spark, path }, i) => {
      const u = ((t * 0.22 + i * 0.31) % 1) * 60;
      Vector3.LerpToRef(
        path[Math.floor(u)],
        path[Math.ceil(u)],
        u % 1,
        spark.position,
      );
    });
  };
}
