import { CreateTube } from "@babylonjs/core/Meshes/Builders/tubeBuilder";
import { Curve3 } from "@babylonjs/core/Maths/math.path";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import {
  C,
  V,
  group,
  lit,
  flare,
  ball,
  clamp,
  smooth,
  type Frame,
  type Scene,
  type Texture,
} from "../engine/tools";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { GlowLayer } from "@babylonjs/core/Layers/glowLayer";
import "@babylonjs/core/Layers/effectLayerSceneComponent";
import { glsl, wgsl } from "../shaders/filament";

const keys = [
  [-5, -4.4, 4],
  [-0.4, -2.4, 4.85],
  [2.85, -1.16, 7.15],
  [5.6, 0.28, 9.35],
  [5.9, 1.12, 10.72],
  [4.9, 1.51, 11.8],
  [2, 1.04, 12.6],
  [-0.3, 0.26, 11.2],
  [-0.38, 0.21, 9.7],
  [1, 0.35, 7.12],
  [3, 1.1, 6.42],
  [5.1, 1.91, 6.26],
  [8, 2.83, 7.6],
  [9.7, 2.22, 10],
  [7, -1.9, 14],
  [0.05, -1.02, 14.8],
  [-1.6, 0.56, 18.4],
  [0.5, 1.65, 22],
  [3.9, 2.46, 26.3],
  [5.4, 0.2, 28],
  [4.45, -1.36, 28.76],
  [1.24, -1.48, 30],
  [-1, 0.2, 33.5],
  [-0.8, 2.25, 38],
  [2, 2.8, 42],
  [5, 1.3, 45.8],
  [4.1, 0.1, 47.2],
  [1.5, -0.5, 48],
  [0.1, -1.4, 53],
  [3, -1.7, 60],
  [5, 0.2, 64],
  [2.9, 2.7, 68],
  [-1, 2.25, 71],
  [-2, 0.1, 75],
  [1, -2.2, 79],
  [5, -1.9, 83],
  [6, 0.6, 85],
  [4, 3.3, 89],
  [-1, -0.75, 96],
  [2.9, -1.34, 98],
  [7.2, 0.21, 101],
  [5.26, 3.8, 105],
  [0.55, 3.4, 108],
  [-2.1, 0.65, 113],
  [-1, -1.55, 120],
  [0.6, -1.32, 127],
  [4, -1.88, 130],
  [6.15, 0.85, 132],
  [4.5, 3.8, 135],
  [1.05, 4.05, 137],
  [-2.5, 1.36, 142],
  [0.1, 0.08, 146],
  [4.1, 0.6, 149],
  [4.75, 3.8, 151],
  [2.05, 4.7, 153],
  [0.4, 2.2, 155],
  [3.5, 0.6, 158],
  [4.4, 2.6, 162],
  [-0.05, 2.6, 165],
  [0.13, -0.84, 168],
  [2, -1.43, 170],
  [5.2, -1.35, 173],
  [8.4, 0.26, 176],
  [15, -0.45, 180],
];
export function filament(s: Scene, tex: Texture, low: boolean) {
  const path = Curve3.CreateCatmullRomSpline(
    keys.map((k) => V(...k)),
    16,
    false,
  ).getPoints();
  const root = group(s, "photons", 0, 0, 0);
  const light = new PointLight("travelling light", V(), s);
  light.diffuse = C("#ff1b0a");
  light.specular = C("#ff3928");
  light.range = 6;
  const core = CreateTube(
    "thread",
    {
      radiusFunction: (i) => 0.012 * (1 - smooth(171, 180, path[i].z)),
      path,
      tessellation: 7,
    },
    s,
  );
  const hot = lit(s, "incandescent", "#ff5833");
  core.material = hot;
  const glow = new GlowLayer("bloom", s, {
    mainTextureRatio: low ? 0.22 : 0.4,
    blurKernelSize: 30,
  });
  glow.addIncludedOnlyMesh(core);
  s.onNewMeshAddedObservable.add((mesh) => {
    if (
      [
        "earth",
        "VV",
        "circuit board",
        "amber lens",
        "iris blades",
        "front bezel",
        "focus scale",
        "RevFlow",
        "Finance & Voice Agents",
        "Edge Vision Monitor",
        "flight feathers",
        "graphite",
        "crown",
      ].includes(mesh.name)
    )
      glow.addIncludedOnlyMesh(mesh as typeof core);
  });
  glow.customEmissiveColorSelector = (m, _sub, _mat, c) =>
    m === core ? c.set(2.5, 0.044, 0.012, 1) : c.set(0, 0, 0, 1);
  const plasma = CreateTube(
    "corona",
    { radius: 0.086, path, tessellation: 12 },
    s,
  );
  const gpu = s.getEngine().isWebGPU;
  const aura = new ShaderMaterial("filament", s, gpu ? wgsl : glsl, {
    shaderLanguage: gpu ? 1 : 0,
    attributes: ["position", "normal"],
    uniforms: ["worldViewProjection", "eye", "gain"],
    needAlphaBlending: true,
  });
  aura.alphaMode = 1;
  aura.disableDepthWrite = true;
  plasma.material = aura;
  const spark = ball(root, hot, 0, 0, 0, 0.047, 0.047, 0.047, 6);
  const halo = flare(spark, tex, 0, 0, 0, 1.9, 1.9, "#ff2511", 0.9);
  flare(spark, tex, 0, 0, 0, 2.7, 0.045, "#ff8b61", 0.72);
  const ambient = flare(root, tex, 3.25, 0.8, 10.8, 12, 10, "#e81006", 0.54);
  const lineLight = new PointLight("grazing light", V(2.9, 0.9, 6.55), s);
  lineLight.diffuse = C("#ff1d0d");
  lineLight.specular = C("#f0281b");
  lineLight.range = 4;
  return ({ p, t, speed, beat }: Frame) => {
    const eye = s.activeCamera!.position;
    const end = 1 - 0.51 * smooth(1.214, 1.3, p);
    const charge = (1 + beat * 0.32 + Math.min(0.3, speed * 0.45)) * end;
    const strength = Math.min(1, end * 2);
    hot.emissiveColor.set(
      1.2 * strength,
      (0.32 + 0.08 * Math.sin(t * 2)) * strength,
      0.19 * strength,
    );
    glow.intensity =
      charge *
      (1.32 - 0.93 * smooth(0.46, 0.51, p) * (1 - smooth(0.68, 0.72, p)));
    aura.setVector3("eye", eye);
    aura.setFloat("gain", charge);
    // The opening orbit doubles back in Z, so trace it by path distance
    // before handing off to the strictly increasing section of the spline.
    const depth = eye.z + 6;
    let j = 15 * 16;
    while (j < path.length - 2 && path[j + 1].z < depth) j++;
    const zIndex = j + clamp((depth - path[j].z) / (path[j + 1].z - path[j].z));
    const i = smooth(0.056, 0.151, p);
    const n = Math.min(
      path.length - 2,
      (151 + Math.sin(t * 0.46) * 10) * (1 - i) +
        (zIndex + Math.sin(t * 1.6) * 4) * i,
    );
    const k = Math.floor(n);
    const pt = path[k].add(path[k + 1].subtract(path[k]).scale(n - k));
    spark.position.copyFrom(pt);
    spark.setEnabled(end > 0.1);
    light.position.copyFrom(pt);
    light.intensity =
      charge *
      1.2 *
      (1 - 0.94 * smooth(0.7, 0.746, p) * (1 - smooth(0.84, 0.89, p)));
    halo.alpha = charge * 0.96;
    lineLight.intensity = (1 - smooth(0.055, 0.15, p)) * (0.97 + beat);
    ambient.alpha = 0.54 * (1 - smooth(0.04, 0.12, p));
  };
}
