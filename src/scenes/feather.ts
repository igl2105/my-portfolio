import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { Vector4 } from "@babylonjs/core/Maths/math.vector";
import { CreateTube } from "@babylonjs/core/Meshes/Builders/tubeBuilder";
import {
  C,
  V,
  clamp,
  flare,
  group,
  lit,
  matte,
  mix,
  place,
  random,
  smooth,
  surface,
  type Frame,
  type Scene,
  type Texture,
} from "../engine/tools";
import { glsl, wgsl } from "../shaders/plumage";

// The narrow leading vane and broad trailing vane share a cambered shaft.
function spine(u: number) {
  return V(
    -0.53 * Math.sin(Math.PI * u) + 0.21,
    (u - 0.5) * 6.36,
    0.4 * Math.sin(u * 4.5) - 0.16,
  );
}

export function feather(scene: Scene, tex: Texture, low: boolean) {
  const root = group(scene, "fallen eagle feather", 3.2, 0.25, 28.6);
  const motion = new Vector4();
  const rand = random(723);
  const positions: number[] = [],
    indices: number[] = [],
    colors: number[] = [],
    coords: number[] = [];
  const segments = low ? 10 : 15;
  const rows = low ? 275 : 465;
  // Nearby barbs part in groups, leaving natural splits along the outline.
  for (const side of [-1, 1]) {
    const gaps = Array.from({ length: 17 }, () => ({
      start: 0.21 + rand() * 0.72,
      depth: 0.14 + rand() * 0.52,
      width: 0.004 + rand() * 0.012,
    }));
    for (let i = 0; i < rows; i++) {
      const u = 0.125 + ((i + 0.35) * 0.873) / rows;
      const base = spine(u);
      const h = (u - 0.125) / 0.875;
      const down = 1 - smooth(0.15, 0.32, u);
      const taper = Math.pow(Math.sin(Math.PI * h), 0.54);
      const ragged = (rand() - 0.5) * (0.036 + down * 0.42);
      const breadth =
        (side < 0 ? 1.06 : 0.77) *
        taper *
        (1.25 - 0.62 * h) *
        (1 - 0.13 * smooth(0.52, 0.78, u)) *
        (1 + ragged + 0.018 * Math.sin(47 * u));
      const rise =
        (1 - u) * (1 - Math.exp(-2.9 * breadth)) * (0.96 + 1.45 * h) +
        down * (rand() - 0.63) * 0.94;
      const wave = rand() * 6.28;
      const groupShade =
        0.9 + 0.12 * Math.sin(u * 98) + 0.085 * Math.cos(u * 141);
      const brightness = (0.55 + 0.68 * rand()) * groupShade;
      const width =
        ((6.36 * 0.873) / rows) * mix(0.615, 0.16 + 0.32 * rand(), down);
      const part = gaps.reduce((sum, g) => {
        const d = (u - g.start) / g.width;
        return (
          sum + Math.sign(d) * Math.exp(-Math.abs(d) * 1.7) * g.depth * 0.32
        );
      }, 0);
      const seed = rand();
      const curl = down * (rand() - 0.5);
      for (let j = 0; j <= segments; j++) {
        const v = j / segments;
        const arc = Math.sin(v * Math.PI);
        const x =
          base.x +
          side * breadth * v * (1 + 0.09 * arc) +
          0.46 * (u - 0.37) * rise * v +
          0.052 * down * v * Math.sin(v * 9 + wave);
        const y =
          base.y +
          rise * (0.52 * v + 0.48 * v * v) +
          part * v ** 3 +
          down * 0.1 * Math.sin(v * 9 + wave) * v;
        const z =
          base.z +
          breadth * (0.27 * arc + side * (u - 0.48) * 0.79 * v) +
          0.05 * Math.sin(u * 39 + v * 3) * v +
          curl * v * 0.52;
        const sheen = Math.exp(
          -(((v - 0.43 - 0.21 * Math.sin(u * 7 + side)) / 0.24) ** 2),
        );
        const silver =
          smooth(0.89, 1, v) * (0.22 + 0.11 * Math.cos(u * 30)) +
          0.16 * smooth(0.75, 0.97, u) +
          down * 0.4;
        const light =
          (0.065 + 0.22 * sheen + silver + 0.055 * arc) * brightness;
        const copper =
          (0.08 + 0.58 * smooth(0.68, 1, v)) *
          (side > 0 ? 0.8 : 0.15) *
          (0.55 + 0.45 * Math.cos(u * 15)) *
          brightness;
        for (const edge of [-1, 1]) {
          const k = positions.length / 3;
          const tone = light * (edge < 0 ? 0.57 : 1.08);
          positions.push(x, y + edge * width * (1 - 0.89 * v ** 14), z);
          colors.push(
            tone * 0.89 + copper,
            tone * 0.96 + 0.24 * copper,
            tone * 1.08 + 0.13 * copper,
            seed,
          );
          coords.push(u, v);
          if (edge > 0 && j) indices.push(k - 3, k - 2, k, k - 3, k, k - 1);
        }
      }
    }
  }
  const gpu = scene.getEngine().isWebGPU;
  const mat = new ShaderMaterial("iridescent barbs", scene, gpu ? wgsl : glsl, {
    attributes: ["position", "color", "uv"],
    uniforms: ["worldViewProjection", "motion"],
    shaderLanguage: gpu ? 1 : 0,
  });
  mat.backFaceCulling = false;
  const vane = surface(root, "eagle vanes", positions, indices, mat, coords);
  vane.setVerticesData("color", colors);
  vane.hasVertexAlpha = false;
  const axis = Array.from({ length: 81 }, (_, i) =>
    spine(i / 80).addInPlaceFromFloats(0, 0, -0.024),
  );
  const shaft = place(
    CreateTube(
      "quill",
      {
        path: axis,
        radiusFunction: (i) => 0.006 + 0.051 * (1 - i / 80) ** 1.25,
        tessellation: 10,
        cap: 3,
      },
      scene,
    ),
    root,
  );
  const bone = matte(scene, "polished keratin", "#c4a880", 0.65);
  bone.emissiveColor = C("#593933");
  shaft.material = bone;
  const circuit = place(
    CreateTube(
      "filament in quill",
      {
        path: axis.map((pt, i) =>
          pt.add(V(0, 0, -0.006 - 0.05 * (1 - i / 80) ** 1.25)),
        ),
        radiusFunction: (i) => 0.003 + 0.012 * (1 - i / 80),
        tessellation: 6,
      },
      scene,
    ),
    root,
  );
  const ember = lit(scene, "ember", "#ff3918");
  circuit.material = ember;
  const halo = flare(root, tex, 0, 0, 0.9, 10, 9, "#e33c1c", 0.64);
  const spark = place(group(scene, "quill pulse", 0, 0, 0), root);
  const glint = flare(spark, tex, 0, 0, 0, 1.25, 1.25, "#ff2e0a", 1);
  flare(spark, tex, 0, 0, 0, 1.1, 0.03, "#ff9555", 0.8);
  return ({ p, t, portrait, beat }: Frame) => {
    root.setEnabled(p > 0.08 && p < 0.321);
    if (!root.isEnabled()) return;
    const fall = smooth(0.117, 0.213, p),
      release = smooth(0.224, 0.294, p);
    const phase = t * 0.77;
    const drift = Math.sin(phase);
    root.position.set(
      3.02 -
        0.18 * portrait +
        0.16 * drift +
        1.7 * release -
        0.83 * Math.sin(fall * Math.PI),
      0.26 +
        0.39 * portrait +
        5.6 * (1 - fall) +
        14 * (1 - fall) ** 4 +
        0.17 * Math.cos(phase * 1.45) -
        release * 1.98,
      28.6 + 0.17 * Math.cos(phase * 0.83),
    );
    root.rotation.set(
      0.12 * Math.sin(phase * 0.74) - 0.18 * release,
      0.39 -
        1.44 * (1 - fall) +
        0.22 * drift -
        0.21 * portrait -
        0.83 * release,
      -0.75 + 0.14 * Math.cos(phase * 0.87) + 0.97 * (1 - fall) - 0.5 * release,
    );
    root.scaling.setAll((0.92 - 0.29 * portrait) * (1 - 0.3 * release));
    const pulse = clamp(((t * 0.235 + p * 3) % 1) * 1.38 - 0.14);
    const energy = smooth(0, 0.1, pulse) * (1 - smooth(0.9, 1, pulse));
    mat.setVector4(
      "motion",
      motion.set(t, pulse, release, energy + beat * 0.35),
    );
    spark.position.copyFrom(spine(pulse)).addInPlaceFromFloats(0, 0, -0.11);
    spark.setEnabled(energy > 0.01);
    glint.alpha = energy * (0.78 + 0.22 * beat);
    halo.alpha = 0.44 + 0.21 * fall - 0.49 * release;
    ember.emissiveColor.set(0.92 + beat * 0.2, 0.16 + 0.09 * energy, 0.04);
  };
}
