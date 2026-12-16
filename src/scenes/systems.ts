import { optic } from "./optic";
import { CreateTorus } from "@babylonjs/core/Meshes/Builders/torusBuilder";
import { CreateLineSystem } from "@babylonjs/core/Meshes/Builders/linesBuilder";
import { NodeMaterial } from "@babylonjs/core/Materials/Node/nodeMaterial";
import { InputBlock } from "@babylonjs/core/Materials/Node/Blocks/Input/inputBlock";
import { Color4 } from "@babylonjs/core/Maths/math.color";
import { Quaternion } from "@babylonjs/core/Maths/math.vector";
import {
  C,
  V,
  matte,
  lit,
  group,
  random,
  place,
  flare,
  ball,
  surface,
  Matrix,
  Texture,
  type Scene,
  type Frame,
} from "../engine/tools";

export function systems(s: Scene, tex: Texture, low: boolean) {
  const rand = random(1012);
  const rim = matte(s, "brushed silver", "#b5b2ac", 0.71);
  const reflection = new Texture("/images/sky.webp", s);
  reflection.coordinatesMode = Texture.FIXED_EQUIRECTANGULAR_MODE;
  reflection.level = 0.48;
  rim.reflectionTexture = reflection;
  const signal = lit(s, "pilot", "#ff2518");
  const eye = optic(s, tex, low, reflection);
  const soil = group(s, "terrain", 0, -2.95, 32);
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = [];
  const height = (x: number, z: number) =>
    0.44 * Math.cos(x * 0.73 + z * 0.35) +
    0.21 * Math.sin(z * 0.72 - x) +
    0.022 * x * x;
  for (let j = 0; j <= 100; j++)
    for (let i = 0; i <= 90; i++) {
      const x = i * 0.32 - 14.4,
        z = j * 0.34 - 15;
      pos.push(x, height(x, z) + rand() * 0.13, z);
      uv.push(i / 19, j / 19);
      const k = j * 91 + i;
      if (i * j) idx.push(k - 92, k - 91, k, k - 92, k, k - 1);
    }
  const ground = matte(s, "ground", "#1d181c", 0.04);
  ground.backFaceCulling = false;
  ground.diffuseTexture = s.getTextureByName("/images/basalt.webp");
  surface(soil, "hills", pos, idx, ground, uv);
  const grass = matte(s, "grass", "#332526", 0.12);
  grass.backFaceCulling = false;
  const blade = surface(
    soil,
    "blades",
    [
      -0.026, 0, 0, 0.026, 0, 0, 0, 0.52, 0.05, -0.019, 0.5, 0.05, -0.065, 0.92,
      0.21,
    ],
    [0, 1, 2, 0, 2, 3, 3, 2, 4],
    grass,
  );
  const transforms = new Float32Array(16 * (low ? 3100 : 9800));
  for (let i = 0; i < transforms.length; i += 16) {
    const x = rand() * 17 - 8,
      z = rand() * 25 - 12,
      h = rand() * 0.82 + 0.1;
    Matrix.Compose(
      V(h, h, h),
      Quaternion.RotationYawPitchRoll(rand() * 6, 0.25 * rand(), 0.6 - rand()),
      V(x, height(x, z), z),
    ).copyToArray(transforms, i);
  }
  blade.thinInstanceSetBuffer("matrix", transforms, 16);
  const gate = group(s, "human approval", 4, 0.43, 47);
  const arcs = [4.8, 4.24, 3.92, 3.71, 2.64].map((diameter, i) => {
    const m = place(
      CreateTorus(
        "gimbal",
        {
          diameter,
          thickness: [0.105, 0.028, 0.14, 0.016, 0.05][i],
          tessellation: 80,
        },
        s,
      ),
      gate,
    );
    m.material = i === 3 ? signal : rim;
    return m;
  });
  const node = new NodeMaterial("decision", s, {
    shaderLanguage: s.getEngine().isWebGPU ? 1 : 0,
  });
  node.setToDefault();
  node.build();
  const color = node.getBlockByName("color") as InputBlock;
  if (color) color.value = new Color4(1, 0.3, 0.2, 1);
  const points = Array.from({ length: low ? 50 : 84 }, (_, i) => {
    const a = i * 2.4,
      y = 1 - i / (low ? 25 : 42),
      r = Math.sqrt(1 - y * y);
    const pt = V(Math.cos(a) * r, y, Math.sin(a) * r).scale(
      1.23 + rand() * 0.35,
    );
    const m = ball(
      gate,
      i % 6 === 0 ? node : rim,
      pt.x,
      pt.y,
      pt.z,
      i % 6 === 0 ? 0.102 : 0.056,
      undefined,
      undefined,
      4,
    );
    return m.position;
  });
  const links = points.flatMap((pt, i) =>
    points
      .slice(i + 1)
      .filter((b) => pt.subtract(b).length() < 0.87)
      .map((b) => [pt, b]),
  );
  const graph = place(
    CreateLineSystem("permissions", { lines: links }, s),
    gate,
  );
  graph.color = C("#ad4c40");
  graph.alpha = 0.54;
  const glow = flare(gate, tex, 0, 0, 0.2, 6, 6, "#ff170a", 0.85);
  ball(gate, signal, 0, 0, 0, 0.39);
  const selection = ball(gate, signal, 0, 0, 0, 0.16);
  const traceGlow = flare(selection, tex, 0, 0, 0, 1.4, 1.4, "#ff2919", 1);
  let focus = 0;
  return (frame: Frame) => {
    const { p, t, beat, step, dt } = frame;
    eye(frame);
    if (step >= 0) {
      focus += (step + 1 - focus) * (1 - Math.exp(-dt * 5));
      const target = points[[6, 18, 30][step]];
      selection.position.copyFrom(target);
      traceGlow.alpha = 0.8 + 0.2 * Math.cos(t * 5);
    } else focus *= Math.exp(-dt * 6);
    selection.setEnabled(step >= 0);
    soil.setEnabled(p > 0.07 && p < 0.5);
    gate.setEnabled(p > 0.205 && p < 0.56);
    gate.rotation.y = t * 0.18 + (p - 0.35) * 5 + focus * 1.27;
    arcs.forEach((m, i) =>
      m.rotation.set(
        Math.PI / 2 + Math.sin(t * 0.43 + i + focus) * 0.45,
        t * 0.15 + i * 0.52 + p * 5,
        i * 0.4,
      ),
    );
    glow.alpha = 0.76 + 0.2 * beat;
  };
}
