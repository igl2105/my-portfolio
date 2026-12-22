import {
  ball,
  group,
  lit,
  smooth,
  surface,
  V,
  type Scene,
  type Texture,
  type Frame,
  type TransformNode,
  type Material,
} from "../engine/tools";
import { ronin } from "./ronin";
import { annulus, diskHeight, horizon } from "./orbit";
import { accretion } from "../shaders/accretion";
import { embers } from "../geometry/embers";

// Three inclined, gently warped annuli. The spaces between them give the
// camera room to cross one sheet of fire at a time, from either direction.
function disk(parent: TransformNode, material: Material, low: boolean) {
  const vertices: number[] = [],
    indices: number[] = [];
  const n = low ? 96 : 180;
  const rows = low ? 9 : 16;
  for (const layer of [-1, 0, 1]) {
    for (let row = 0; row <= rows; row++) {
      const r = annulus.inner + (row * (annulus.outer - annulus.inner)) / rows;
      for (let j = 0; j <= n; j++) {
        const a = (j * Math.PI * 2) / n;
        const x = r * Math.cos(a),
          z = r * Math.sin(a);
        const h = layer * (0.115 + 0.037 * Math.sin(a * 5 + r * 3));
        const k = vertices.length / 3;
        vertices.push(x, diskHeight(x, z) + h, z);
        if (row && j)
          indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
      }
    }
  }
  const mesh = surface(parent, "Inclined plasma", vertices, indices, material);
  mesh.applyFog = false;
  mesh.alphaIndex = -1;
}

export function systems(s: Scene, tex: Texture, low: boolean, field: Texture) {
  const strike = ronin(s, tex, low);
  const camera = s.activeCamera!;
  const rig = group(s, "Singularity", horizon.x, horizon.y, horizon.z);
  rig.scaling.setAll(horizon.radius);
  const shadow = lit(s, "Event horizon", "#060507");
  const core = ball(rig, shadow, 0, 0, 0, 2, 2, 2, low ? 48 : 88);
  core.applyFog = false;
  const lens = accretion(s, field, true);
  const shell = ball(rig, lens.material, 0, 0, 0, 4.1, 4.1, 4.1, low ? 32 : 56);
  shell.alphaIndex = -2;
  shell.applyFog = false;
  const plasma = accretion(s, field, false);
  disk(rig, plasma.material, low);
  const orbit = embers(rig, low);
  const eye = V();
  let focus = 0;
  return (frame: Frame) => {
    strike(frame);
    const { p, t, step, dt, beat } = frame;
    // Only cull when the entire disk is behind the lens. The camera leaves
    // the system by moving through it, with no outgoing opacity animation.
    const visibility = smooth(0.252, 0.316, p);
    rig.setEnabled(
      visibility > 0 &&
        camera.position.z < horizon.z + horizon.radius * annulus.outer + 1,
    );
    if (!rig.isEnabled()) {
      focus = 0;
      return;
    }
    core.visibility = visibility;
    camera.position.subtractToRef(rig.position, eye);
    eye.scaleInPlace(1 / horizon.radius);
    focus += (step + 1 - focus) * (1 - Math.exp(-dt * 5));
    lens.update(eye, t, visibility, focus, beat);
    plasma.update(eye, t, visibility, focus, beat);
    orbit(t, visibility);
  };
}
