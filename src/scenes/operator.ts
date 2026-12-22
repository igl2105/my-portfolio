import {
  Matrix,
  V,
  Vector3,
  Texture,
  lit,
  group,
  place,
  flare,
  smooth,
  mix,
  surface,
  CreatePlane,
  type Frame,
  type TransformNode,
  type Scene,
} from "../engine/tools";
import { operatorModel, focal } from "../geometry/operator";
import { workstation } from "../geometry/console";
import { steel } from "../shaders/steel";
import { CreateTube } from "@babylonjs/core/Meshes/Builders/tubeBuilder";

function speech(parent: TransformNode, tex: Texture) {
  const s = parent.getScene();
  const count = 73,
    vertices = new Float32Array(12 * count),
    indices: number[] = [];
  const light = lit(s, "sound trace", "#ff633e");
  light.backFaceCulling = false;
  for (let i = 0; i < count; i++) {
    const k = i * 4;
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const wave = surface(
    parent,
    "voice signal",
    Array.from(vertices),
    indices,
    light,
  );
  wave.setVerticesData("position", vertices, true);
  wave.alwaysSelectAsActiveMesh = true;
  const glow = place(group(s, "speech energy", 0, 0, 0), parent);
  const edge = flare(glow, tex, 0, 0, 0, 420, 73, "#ff2a11", 0.8, false);
  const halo = flare(glow, tex, 0, 0, 0, 150, 226, "#ff2815", 0.55, false);
  const inverse = Matrix.Identity(),
    a = V(),
    b = V();
  return (
    left: Vector3,
    right: Vector3,
    time: number,
    level: number,
    beat: number,
  ) => {
    wave.setEnabled(level > 0.01);
    glow.setEnabled(level > 0.01);
    if (level <= 0.01) return;
    parent.getWorldMatrix().invertToRef(inverse);
    Vector3.TransformCoordinatesToRef(left, inverse, a);
    Vector3.TransformCoordinatesToRef(right, inverse, b);
    glow.position.copyFrom(Vector3.Lerp(a, b, 0.55));
    const t = time * 4;
    edge.alpha = level * (0.72 + beat * 0.2);
    halo.alpha = level * (0.5 + 0.24 * Math.sin(t));
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const x = mix(a.x, b.x, u),
        y = mix(a.y, b.y, u),
        z = mix(a.z, b.z, u) - 13 * Math.sin(u * Math.PI);
      const envelope =
        Math.exp(-(((u - 0.55) * 12) ** 2)) +
        0.34 * Math.exp(-(((u - 0.326) * 15) ** 2)) +
        0.26 * Math.exp(-(((u - 0.76) * 19) ** 2));
      const amp =
        level *
        (0.7 +
          envelope *
            (36 + beat * 13) *
            (1 +
              0.28 * Math.sin(t + u * 31) +
              0.34 * Math.sin(2 * t + u * 115)));
      const w = 0.92 + envelope * 0.14;
      const k = i * 12;
      vertices[k] = vertices[k + 9] = x - w;
      vertices[k + 3] = vertices[k + 6] = x + w;
      vertices[k + 1] = vertices[k + 4] = y - amp;
      vertices[k + 7] = vertices[k + 10] = y + amp;
      vertices[k + 2] =
        vertices[k + 5] =
        vertices[k + 8] =
        vertices[k + 11] =
          z;
    }
    wave.updateVerticesData("position", vertices);
  };
}

export function operator(s: Scene, tex: Texture) {
  const camera = s.activeCamera!;
  const rig = group(s, "Finance & Voice Agents", 0, 0, 8);
  rig.parent = camera;
  const metal = steel(s);
  const robot = operatorModel(rig, metal, tex);
  const screen = workstation(rig, metal, tex);
  const signal = speech(rig, tex);
  const orbit = place(
    CreateTube(
      "operator light",
      {
        path: Array.from({ length: 145 }, (_, j) => {
          const angle = (j * Math.PI) / 72;
          return V(
            517 + 787 * Math.cos(angle),
            36 + 325 * Math.sin(angle) + 201 * Math.cos(angle),
            222 - 96 * Math.cos(angle),
          );
        }),
        radius: 0.98,
        tessellation: 6,
      },
      s,
    ),
    rig,
  );
  orbit.material = lit(s, "agent filament", "#db4028");
  flare(rig, tex, -232, -230, 306, 180, 85, "#fa2209", 0.73, false);
  const clouds = CreatePlane("agent storm", { size: 1 }, s);
  clouds.parent = camera;
  clouds.position.z = 95;
  clouds.applyFog = false;
  const air = lit(s, "backlight", "#000000");
  air.emissiveTexture = new Texture("/images/operator-sky.webp", s);
  air.disableDepthWrite = true;
  clouds.material = air;
  return ({ p, t, beat }: Frame) => {
    const entry = 1 - smooth(0.542, 0.583, p),
      exit = smooth(0.612, 0.642, p);
    const visible = entry < 1 && exit < 1;
    rig.setEnabled(visible);
    clouds.setEnabled(visible);
    if (!visible) return;
    const aspect = s.getEngine().getAspectRatio(camera);
    const portrait = aspect <= 1.1;
    const skyHeight = 2 * clouds.position.z * Math.tan(camera.fov / 2);
    clouds.scaling.set(
      skyHeight * Math.max(1.92, aspect * 1.1),
      skyHeight * 1.11,
      1,
    );
    clouds.position.x =
      skyHeight * (0.028 * Math.sin(t * 0.11) - (portrait ? 0.39 : 0));
    clouds.position.y = skyHeight * (0.027 * Math.sin(t * 0.16) + 0.018);
    air.alpha = 0.935 * (1 - entry) * (1 - exit);
    // The animation rides the gallery dolly. The extra distance on narrow
    // screens fits the console above the project copy without clipping the arm.
    const height = portrait
      ? Math.max(1990, 1330 / aspect)
      : Math.max(1090, 1990 / aspect);
    const size = 8 / focal;
    const z = (height * size) / (2 * Math.tan(camera.fov / 2));
    const lift = portrait ? height * 0.198 : -38;
    const center = portrait
      ? Math.min(-220, (aspect * height) / 2 - 1010)
      : Math.max(-30, (aspect * height) / 2 - 1025);
    rig.position.set(
      (center + entry * 1080 + entry ** 3 * 1590 + exit * 2050) * size,
      (lift + entry * 98 + exit * 200) * size,
      z + entry * 4.1 - exit * 2.4,
    );
    rig.scaling.setAll(size);
    rig.rotation.set(
      0.018 * Math.cos(0.67 * t) + (portrait ? -0.125 : 0),
      0.53 * entry +
        0.79 * exit +
        0.019 * Math.sin(t * 0.52) -
        (portrait ? 0.248 : 0),
      0.027 * entry - 0.036 * exit,
    );
    const press = smooth(0.567, 0.588, p) * (1 - smooth(0.606, 0.625, p));
    const reveal = smooth(0.58, 0.591, p) * (1 - smooth(0.612, 0.628, p));
    rig.computeWorldMatrix(true);
    metal.setVector3("eye", camera.position);
    metal.setFloat("heat", 0.28 + press * 0.26);
    const mic = robot(t, press, reveal);
    const doc = screen(t, press, reveal, beat);
    signal(doc, mic, t, reveal, beat);
  };
}
