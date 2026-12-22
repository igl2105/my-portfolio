import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { Vector4 } from "@babylonjs/core/Maths/math.vector";
import {
  DynamicTexture,
  Mesh,
  V,
  VertexData,
  lit,
  random,
  type Material,
  type Scene,
  type Vector3,
} from "../engine/tools";
import * as filament from "../shaders/filament";
import * as wisps from "../shaders/wisps";

// A tube whose centre line is rewritten every frame.
function cable(
  s: Scene,
  name: string,
  material: Material,
  count: number,
  sides: number,
  radius: number,
) {
  const pos = new Float32Array(count * sides * 3),
    nor = new Float32Array(count * sides * 3),
    idx: number[] = [];
  for (let i = 1; i < count; i++)
    for (let j = 0; j < sides; j++) {
      const a = (i - 1) * sides,
        b = i * sides,
        k = (j + 1) % sides;
      idx.push(a + j, b + j, b + k, b + k, a + k, a + j);
    }
  const mesh = new Mesh(name, s),
    data = new VertexData();
  data.positions = pos;
  data.normals = nor;
  data.indices = idx;
  data.applyToMesh(mesh, true);
  mesh.material = material;
  mesh.alwaysSelectAsActiveMesh = true;
  mesh.isPickable = false;
  // Points are x, y, z from the camera and a thickness factor.
  return {
    mesh,
    draw(line: Float32Array) {
      for (let i = 0; i < count; i++) {
        const a = Math.max(0, i - 1) * 4,
          b = Math.min(count - 1, i + 1) * 4,
          at = i * 4;
        const tx = line[b] - line[a],
          ty = line[b + 1] - line[a + 1],
          tz = line[b + 2] - line[a + 2];
        // The line never runs vertically, so world up gives a steady frame.
        const l = 1 / (Math.hypot(tx, tz) || 1),
          sx = tz * l,
          sz = -tx * l;
        const ux = ty * sz,
          uy = tz * sx - tx * sz,
          uz = -ty * sx,
          m = 1 / (Math.hypot(ux, uy, uz) || 1),
          r = radius * line[at + 3];
        for (let j = 0; j < sides; j++) {
          const angle = (j / sides) * Math.PI * 2,
            c = Math.cos(angle),
            q = Math.sin(angle) * m,
            k = (i * sides + j) * 3;
          nor[k] = sx * c + ux * q;
          nor[k + 1] = uy * q;
          nor[k + 2] = sz * c + uz * q;
          for (let n = 0; n < 3; n++)
            pos[k + n] = line[at + n] + nor[k + n] * r;
        }
      }
      mesh.updateVerticesData("position", pos);
      mesh.updateVerticesData("normal", nor);
    },
  };
}

// The thread that led here turns out to be the line the eagle leaves behind.
export function flightLine(s: Scene, low: boolean) {
  const count = low ? 48 : 84,
    gpu = s.getEngine().isWebGPU;
  const line = new Float32Array(count * 4);
  const hot = lit(s, "flight line", "#ff5833");
  const aura = new ShaderMaterial(
    "flight glow",
    s,
    gpu ? filament.wgsl : filament.glsl,
    {
      shaderLanguage: gpu ? 1 : 0,
      attributes: ["position", "normal"],
      uniforms: ["worldViewProjection", "eye", "gain"],
      needAlphaBlending: true,
    },
  );
  const origin = V();
  aura.alphaMode = 1;
  aura.disableDepthWrite = true;
  const core = cable(s, "flight line", hot, count, low ? 5 : 7, 0.013),
    glow = cable(s, "corona", aura, count, low ? 8 : 12, 0.094);
  core.mesh.applyFog = false;
  return {
    count,
    line,
    show(on: boolean) {
      core.mesh.setEnabled(on);
      glow.mesh.setEnabled(on);
    },
    draw(eye: Vector3, gain: number) {
      core.draw(line);
      glow.draw(line);
      // Follow the camera, or the halo sorts behind the sunrise plate.
      core.mesh.position.copyFrom(eye);
      glow.mesh.position.copyFrom(eye);
      aura.setVector3("eye", origin);
      aura.setFloat("gain", gain);
      hot.emissiveColor.set(1.15 * gain, 0.34 * gain, 0.2 * gain);
    },
  };
}

function puff(s: Scene) {
  const tex = new DynamicTexture("cloud scrap", 256, s, true);
  const ctx = tex.getContext() as CanvasRenderingContext2D,
    rand = random(907);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 256, 256);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 90; i++) {
    const a = rand() * Math.PI * 2,
      d = 88 * Math.sqrt(rand()),
      x = 128 + d * Math.cos(a),
      y = 128 + d * Math.sin(a) * 0.62,
      r = 14 + 38 * rand() * (1 - d / 130);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${0.07 + 0.13 * rand()})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  tex.update();
  return tex;
}
export function cloudScraps(s: Scene, low: boolean) {
  const count = low ? 12 : 27,
    rand = random(331),
    gpu = s.getEngine().isWebGPU;
  const pos: number[] = [],
    uv: number[] = [],
    seed: number[] = [],
    idx: number[] = [];
  for (let i = 0; i < count; i++) {
    // Most skim past below. The rest pass wide, clear of the eagle's station.
    const under = i % 3 > 0,
      side = i % 2 ? 1 : -1,
      x = side * (under ? 9 * rand() : 8 + 6 * rand()),
      y = under ? -6.4 + 2.6 * rand() : -2 + 7 * rand(),
      size = under ? 3.6 + 3 * rand() : 3 + 3.5 * rand(),
      turn = (rand() - 0.5) * 0.7,
      pace = rand(),
      weight = (under ? 0.6 : 0.36) + 0.3 * rand();
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      pos.push(x, y, i / count);
      uv.push(u, v);
      seed.push(size, turn, pace, weight);
    }
    const k = i * 4;
    idx.push(k, k + 1, k + 2, k + 2, k + 3, k);
  }
  const mesh = new Mesh("cloud scraps", s),
    data = new VertexData();
  data.positions = pos;
  data.uvs = uv;
  data.colors = seed;
  data.indices = idx;
  data.applyToMesh(mesh);
  mesh.alwaysSelectAsActiveMesh = true;
  mesh.isPickable = false;
  const mat = new ShaderMaterial("wisps", s, gpu ? wisps.wgsl : wisps.glsl, {
    shaderLanguage: gpu ? 1 : 0,
    attributes: ["position", "uv", "color"],
    uniforms: ["viewProjection", "eye", "sun"],
    samplers: ["puff"],
    needAlphaBlending: true,
  });
  mat.backFaceCulling = false;
  mat.disableDepthWrite = true;
  mat.setTexture("puff", puff(s));
  mesh.material = mat;
  const at = new Vector4(),
    light = new Vector4();
  return {
    mesh,
    drift(eye: Vector3, time: number, sun: Vector3, gain: number) {
      mesh.position.copyFrom(eye).addInPlaceFromFloats(0, 0, 12);
      mat.setVector4("eye", at.set(eye.x, eye.y, eye.z, time));
      mat.setVector4("sun", light.set(sun.x, sun.y, sun.z, gain));
    },
  };
}
