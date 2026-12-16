import { DefaultRenderingPipeline } from "@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline";
import "@babylonjs/core/PostProcesses/RenderPipeline/postProcessRenderPipelineManagerSceneComponent";
import "@babylonjs/core/Rendering/depthRendererSceneComponent";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent";
import type { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import type { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { smooth, type Scene, type Animate } from "./tools";
export function lens(
  s: Scene,
  camera: FreeCamera,
  rim: DirectionalLight,
): Animate {
  const pipe = new DefaultRenderingPipeline(
    "optics",
    false,
    s,
    [camera],
    false,
  );
  pipe.depthOfFieldEnabled = true;
  pipe.depthOfField.focalLength = 62;
  pipe.depthOfField.lensSize = 60;
  pipe.fxaaEnabled = true;
  pipe.prepare();
  const shadow = new ShadowGenerator(1024, rim);
  shadow.usePercentageCloserFiltering = true;
  shadow.filteringQuality = ShadowGenerator.QUALITY_LOW;
  shadow.bias = 0.00055;
  shadow.normalBias = 0.025;
  shadow.darkness = 0.14;
  for (const m of s.meshes.filter((m) => m.name === "asteroid").slice(0, 5)) {
    m.receiveShadows = true;
    shadow.addShadowCaster(m);
  }
  return ({ p, speed }) => {
    const zoom = smooth(0.04, 0.1, p) * (1 - smooth(0.11, 0.15, p));
    pipe.depthOfField.focusDistance = 8200 - zoom * 4200;
    pipe.depthOfField.fStop = Math.max(0.95, 2.1 - speed * 3);
    rim.shadowEnabled = p < 0.14;
  };
}
