import { gallery } from "../scenes/gallery";
import { residence } from "../scenes/residence";
import { studio } from "../scenes/studio";
import { routeLength } from "../data/content";
import { eagle } from "../scenes/eagle";
import { Scene } from "@babylonjs/core/scene";
import { Engine } from "@babylonjs/core/Engines/engine";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { Color4 } from "@babylonjs/core/Maths/math.color";
import { GPUParticleSystem } from "@babylonjs/core/Particles/gpuParticleSystem";
import "@babylonjs/core/Particles/webgl2ParticleSystem";
import "@babylonjs/core/Particles/computeShaderParticleSystem";
import "@babylonjs/core/Particles/particleSystemComponent";
import {
  C,
  V,
  lit,
  CreatePlane,
  Texture,
  softTexture,
  smooth,
  clamp,
  type Animate,
  type ViewOptions,
} from "./tools";
import { dolly } from "./camera";
import { clouds } from "../shaders/clouds";
import { air } from "../shaders/air";
import { filament } from "../geometry/thread";
import { belt } from "../geometry/asteroids";
import { systems } from "../scenes/systems";

async function device(host: HTMLElement, forceGL: boolean) {
  const fresh = () => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.replaceChildren(canvas);
    return canvas;
  };
  if (!forceGL && "gpu" in navigator) {
    try {
      const { WebGPUEngine } =
        await import("@babylonjs/core/Engines/webgpuEngine");
      await import("@babylonjs/core/Engines/WebGPU/Extensions/engine.computeShader");
      if (await WebGPUEngine.IsSupportedAsync) {
        const web = new WebGPUEngine(fresh(), {
          antialias: true,
          powerPreference: "high-performance",
          audioEngine: false,
        });
        try {
          await web.initAsync();
          return web;
        } catch (e) {
          web.dispose();
          throw e;
        }
      }
    } catch (error) {
      console.warn("Switching to WebGL 2", error);
    }
  }
  const canvas = fresh();
  if (
    !canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    })
  )
    throw Error("No GPU context");
  return new Engine(canvas, true, {
    audioEngine: false,
    alpha: false,
    stencil: true,
  });
}
export async function createWorld(
  host: HTMLElement,
  progress: (n: number) => void,
  fail: () => void,
  signal: AbortSignal,
  forceGL = false,
) {
  const engine: AbstractEngine = await device(host, forceGL);
  if (signal.aborted) {
    engine.dispose();
    return;
  }
  const s = new Scene(engine);
  const cleanups: (() => void)[] = [];
  let dead = false;
  function dispose() {
    if (dead) return;
    dead = true;
    cleanups.forEach((fn) => fn());
    s.dispose();
    engine.dispose();
  }
  signal.addEventListener("abort", dispose, { once: true });
  try {
    progress(32);
    s.clearColor = new Color4(0.02, 0.02, 0.02, 1);
    s.fogMode = Scene.FOGMODE_LINEAR;
    s.fogStart = 12.5;
    s.fogEnd = 25;
    s.fogColor = C("#0c080a");
    s.skipPointerMovePicking = true;
    const camera = new FreeCamera("dolly", V(), s);
    camera.minZ = 0.06;
    camera.maxZ = 175;
    s.activeCamera = camera;
    const low = matchMedia("(pointer:coarse)").matches || innerWidth < 760;
    let portrait = 0,
      roninPortrait = 0,
      scale = 1;
    function resize() {
      const aspect = host.clientWidth / Math.max(1, host.clientHeight);
      portrait = clamp((1.28 - aspect) / 0.78);
      roninPortrait = aspect <= 1.1 ? Math.max(0.835, portrait) : 0;
      const dpr =
        Math.min(
          devicePixelRatio,
          low ? 1.35 : 1.5,
          Math.sqrt(
            (low ? 1100000 : 2150000) /
              Math.max(1, host.clientWidth * host.clientHeight),
          ),
        ) * scale;
      engine.setHardwareScalingLevel(1 / dpr);
      engine.resize();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    cleanups.push(() => observer.disconnect());
    const hemi = new HemisphericLight("sky", V(0.5, 1, -0.22), s);
    hemi.intensity = 0.29;
    hemi.diffuse = C("#a49eae");
    hemi.groundColor = C("#270e1a");
    const rim = new DirectionalLight("sun", V(-0.75, -1, -0.55), s);
    rim.intensity = 1.88;
    rim.diffuse = C("#fff4e9");
    const plane = CreatePlane("dust sky", { width: 1, height: 1 }, s);
    plane.parent = camera;
    plane.position.z = 110;
    plane.applyFog = false;
    const sky = clouds(s);
    plane.material = sky.material;
    const horizon = CreatePlane(
      "high altitude sunrise",
      { width: 1, height: 1 },
      s,
    );
    horizon.parent = camera;
    horizon.position.z = 105;
    horizon.applyFog = false;
    const sunrise = lit(s, "dawn", "#000000");
    sunrise.emissiveTexture = new Texture("/images/dawn.webp", s);
    sunrise.disableDepthWrite = true;
    sunrise.alpha = 0;
    horizon.material = sunrise;
    const tex = softTexture(s);
    const dust = new GPUParticleSystem(
      "stardust",
      { capacity: low ? 900 : 2350 },
      s,
    );
    dust.blendMode = 2;
    dust.emitter = camera.position;
    dust.particleTexture = tex;
    dust.minEmitBox = V(-13, -7, 1.9);
    dust.maxEmitBox = V(13, 7, 29);
    dust.minSize = 0.018;
    dust.maxSize = 0.078;
    dust.minLifeTime = 5;
    dust.maxLifeTime = 11;
    dust.color1 = new Color4(0.69, 0.65, 0.62, 0.65);
    dust.color2 = new Color4(1, 0.25, 0.16, 0.8);
    dust.colorDead = new Color4(0.4, 0.24, 0.22, 0);
    dust.direction1 = V(-0.035, 0.08, -0.04);
    dust.direction2 = V(0.038, 0.045, -0.028);
    dust.updateSpeed = 0.016;
    dust.emitRate = low ? 180 : 460;
    dust.preWarmCycles = 32;
    dust.preWarmStepOffset = 8;
    dust.start();
    const model = fetch("/sattva.bin", { signal }).then((r) => {
      if (!r.ok) throw Error("House model unavailable");
      return r.arrayBuffer();
    });
    const animations: Animate[] = [belt(s, low), filament(s, tex, low)];
    progress(58);
    animations.push(
      systems(s, tex, low, sky.field),
      gallery(s, tex),
      eagle(s, tex, low, horizon),
    );
    const buffer = await model;
    if (dead) return;
    animations.push(residence(s, tex, buffer, low), studio(s, tex, low));
    if (!low && !forceGL && !new URLSearchParams(location.search).has("lite")) {
      const { lens } = await import("./lens");
      if (dead) return;
      animations.push(lens(s, camera, rim));
    }
    // After the scene optics, before the separate HTML content and controls.
    animations.push(air(s, sky.field, low));
    const target = V(),
      mouse = V();
    const point = (e: PointerEvent) => {
      if (e.pointerType === "mouse")
        target.set(
          (e.clientX / innerWidth) * 2 - 1,
          1 - (e.clientY / innerHeight) * 2,
          0,
        );
    };
    window.addEventListener("pointermove", point, { passive: true });
    cleanups.push(() => window.removeEventListener("pointermove", point));
    let elapsed = 0,
      avg = 0,
      samples = 0,
      paused = false,
      contextTimer = 0;
    engine.onContextLostObservable.add(() => {
      paused = true;
      contextTimer = window.setTimeout(fail, 6500);
    });
    engine.onContextRestoredObservable.add(() => {
      paused = false;
      clearTimeout(contextTimer);
      resize();
    });
    cleanups.push(() => clearTimeout(contextTimer));
    function render(
      p: number,
      dt: number,
      beat: number,
      step = -1,
      view: ViewOptions = { finish: 0, turn: 0, plan: false, service: 0 },
      speed = 0,
    ) {
      if (dead || paused) return;
      elapsed += dt;
      mouse.addInPlace(target.subtract(mouse).scale(1 - Math.exp(-dt * 3.3)));
      const frame = {
        view,
        p,
        t: elapsed,
        dt,
        beat,
        step,
        portrait:
          portrait +
          (roninPortrait - portrait) *
            smooth(0.098, 0.149, p) *
            (1 - smooth(0.254, 0.309, p)),
        speed,
      };
      const travel = smooth(0.02, 0.42, speed);
      dust.updateSpeed = 0.016 + 0.009 * travel;
      dust.color1.a = 0.65 + 0.18 * travel;
      dolly(camera, frame, mouse);
      const factor =
        Math.max(1.04, engine.getAspectRatio(camera) / 2.2) *
        2.14 *
        110 *
        Math.tan(camera.fov / 2);
      plane.scaling.set(factor * 2.2, factor, 1);
      const lift = smooth(1.15, 1.247, p);
      horizon.setEnabled(lift > 0);
      const vertical = 1 + 0.39 * portrait;
      horizon.scaling.set(factor * 2.1 * vertical, factor * 0.96 * vertical, 1);
      horizon.position.x = -factor * (0.035 + 0.41 * portrait);
      horizon.position.y = factor * (0.018 + 0.22 * portrait);
      sunrise.alpha = 0.98 * lift;
      const dim =
        1 -
        0.64 * smooth(0.07, 0.16, p) +
        0.43 * smooth(0.65, 0.77, p) -
        0.56 * smooth(0.88, 0.99, p) +
        0.34 * smooth(1.16, 1.25, p) +
        0.045 * travel;
      const forest = smooth(0.112, 0.168, p) * (1 - smooth(0.416, 0.483, p));
      const dawn = smooth(0.27, 0.35, p) * (1 - smooth(0.429, 0.5, p));
      const approach = 1 - smooth(0.162, 0.211, p);
      sky.update(
        elapsed,
        dim,
        forest,
        dawn,
        1 -
          0.395 * frame.portrait -
          0.087 * approach +
          0.087 * smooth(0.211, 0.247, p),
      );
      hemi.diffuse.set(
        0.65 - 0.42 * forest,
        0.62 + forest * 0.38,
        0.68 + 0.25 * forest,
      );
      rim.diffuse.set(
        1 - 0.75 * forest,
        0.96 - 0.52 * dawn,
        0.92 - 0.63 * dawn,
      );
      s.fogColor.set(
        0.047 + 0.31 * dawn + 0.045 * forest,
        0.031 + 0.078 * forest,
        0.04 + 0.089 * forest,
      );
      for (const fn of animations) fn(frame);
      engine.beginFrame();
      s.render();
      engine.endFrame();
      if (dt > 0) {
        avg += dt;
        samples++;
        if (samples >= 45) {
          const old = scale;
          if (avg / samples > 0.031) scale = Math.max(0.55, scale - 0.13);
          else if (avg / samples < 0.018) scale = Math.min(1, scale + 0.045);
          if (scale !== old) resize();
          avg = 0;
          samples = 0;
        }
      }
    }
    // Submit a representative view of every material family behind the loader.
    // Otherwise the first visit to the disk and PBR screens stalls for compilation.
    // The narrow phone camera misses off-axis geometry until the camera turns.
    // Prepare those draws and the gallery lights too.
    const shots = low
      ? [
          0,
          0.106,
          0.21,
          0.386,
          0.528,
          0.596,
          0.683,
          0.791,
          0.991,
          1.129,
          routeLength,
          0,
        ]
      : [0, 0.21, 0.386, 0.528, 0.596, 0.791, 0.991, 1.129, routeLength, 0];
    for (const [i, p] of shots.entries()) {
      s.skipFrustumClipping = low && i < shots.length - 1;
      render(p, 0, 0);
      await s.whenReadyAsync();
      if (dead) return;
      render(p, 0, 0);
      progress(64 + Math.round(((i + 1) * 30) / shots.length));
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      if (dead) return;
    }
    host.dataset.backend = engine.isWebGPU ? "WebGPU" : "WebGL2";
    return { render, dispose };
  } catch (e) {
    dispose();
    if (engine.isWebGPU && !signal.aborted) {
      return await createWorld(host, progress, fail, signal, true);
    }
    throw e;
  }
}
