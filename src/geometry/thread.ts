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
  [-2.5, 2.8, 22],
  [2.7, 3.71, 26.3],
  [7.4, 3.08, 29],
  [6.16, 2.17, 30.76],
  [1.24, 0.56, 32],
  [-0.4, -1.44, 33.5],
  [0.76, 0.4, 38],
  [2.67, 0.25, 40.8],
  [3.74, 0.46, 42.4],
  [4.36, 1.28, 43.85],
  [3.68, 1.96, 44.78],
  [2.16, 1.35, 45.28],
  [1.46, -0.34, 45.93],
  [1.88, -1.53, 47.65],
  [2.2, -1.66, 49.34],
  [0.14, -0.92, 52.45],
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
  // It leaves over the viewer's shoulder, where the eagle takes it up.
  [-1.9, 2.4, 158],
  [-4.6, 4.4, 162],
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
      radiusFunction: (i) => {
        const z = path[i].z;
        const taper = smooth(18, 24, z) * (1 - smooth(32, 38, z));
        return 0.012 * (1 - 0.58 * taper) * (1 - smooth(156, 162, z));
      },
      path,
      tessellation: 7,
    },
    s,
  );
  const hot = lit(s, "incandescent", "#ff5833");
  core.material = hot;
  let quiet = 1;
  const glow = new GlowLayer("bloom", s, {
    mainTextureRatio: low ? 0.22 : 0.4,
    blurKernelSize: 30,
  });
  glow.addIncludedOnlyMesh(core);
  s.onNewMeshAddedObservable.add((mesh) => {
    if (
      [
        "earth",
        "Event horizon",
        "VV",
        "circuit board",
        "katana edge",
        "visor",
        "circuit cut",
        "RevFlow",
        "voice signal",
        "operator light",
        "Edge Vision Monitor",
        "flight line",
        "flight feathers",
        "graphite",
        "crown",
      ].includes(mesh.name)
    )
      glow.addIncludedOnlyMesh(mesh as typeof core);
  });
  glow.customEmissiveColorSelector = (m, _sub, _mat, c) =>
    m === core
      ? c.set(2.5 * quiet, 0.044 * quiet, 0.012 * quiet, 1)
      : [
            "katana edge",
            "visor",
            "circuit cut",
            "voice signal",
            "operator light",
          ].includes(m.name)
        ? c.set(1.65, 0.044, 0.012, 1)
        : m.name === "flight line"
          ? c.set(2.1, 0.044, 0.012, 1)
          : c.set(0, 0, 0, 1);
  const plasma = CreateTube(
    "corona",
    {
      radiusFunction: (i) => 0.086 * (1 - smooth(156, 162, path[i].z)),
      path,
      tessellation: 12,
    },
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
    quiet = 1 - 0.974 * smooth(0.109, 0.164, p) * (1 - smooth(0.249, 0.305, p));
    const agentPass = smooth(0.548, 0.58, p) * (1 - smooth(0.611, 0.642, p));
    const visible = 1 - agentPass;
    quiet *= visible;
    core.visibility = visible;
    const strength = Math.min(1, end * 2) * (0.63 + 0.37 * quiet);
    hot.emissiveColor.set(
      1.2 * strength,
      (0.32 + 0.08 * Math.sin(t * 2)) * strength,
      0.19 * strength,
    );
    glow.intensity =
      charge *
      (1.32 - 0.93 * smooth(0.46, 0.51, p) * (1 - smooth(0.68, 0.72, p)));
    aura.setVector3("eye", eye);
    aura.setFloat("gain", charge * quiet);
    // The opening orbit doubles back in Z, so trace it by path distance
    // before handing off to the strictly increasing section of the spline.
    const bend = smooth(0.33, 0.4, p) * (1 - smooth(0.46, 0.52, p));
    const depth = eye.z + 6 - 2.55 * bend;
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
    spark.scaling.setAll(quiet);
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
