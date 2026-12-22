import {
  Mesh,
  VertexData,
  clamp,
  place,
  smooth,
  type TransformNode,
} from "../engine/tools";
import { blaze } from "../shaders/blaze";
import { blade } from "./kata";
import type { Slash } from "../scenes/slash";

// The steel starts past the guard and bows slightly towards its edge.
export const steel = { from: 0.62, long: 3.18, bow: 0.061 };

// A sheet swept by the blade over the last moments. Held still it rises
// from the edge as flame. In a fast cut it stretches into the arc.
export function slashArc(parent: TransformNode, low: boolean) {
  const across = low ? 9 : 13,
    ages = low ? 60 : 96,
    life = 760;
  const count = (across + 1) * (ages + 1);
  const xyz = new Float32Array(count * 3),
    pace = new Float32Array(count * 4).fill(1),
    uv: number[] = [],
    indices: number[] = [];
  for (let i = 0, k = 0; i <= ages; i++)
    for (let j = 0; j <= across; j++, k++) {
      uv.push(j / across, i / ages);
      if (i * j)
        indices.push(
          k - across - 2,
          k - across - 1,
          k,
          k - across - 2,
          k,
          k - 1,
        );
    }
  const mesh = place(new Mesh("blade trail", parent.getScene()), parent),
    data = new VertexData();
  data.positions = xyz;
  data.colors = pace;
  data.uvs = uv;
  data.indices = indices;
  data.applyToMesh(mesh, true);
  const material = blaze(parent.getScene());
  mesh.material = material;
  mesh.alwaysSelectAsActiveMesh = true;
  mesh.isPickable = false;
  return (t: number, { past }: Slash, gain: number, lift: number) => {
    mesh.setEnabled(gain > 0.004);
    if (!mesh.isEnabled()) return;
    let tip: { x: number; y: number; z: number } | undefined,
      before = 0;
    for (let i = 0, k = 0, c = 0; i <= ages; i++) {
      const v = i / ages,
        // Fresh samples sit closer together, where the arc bends most.
        age = life * (0.3 * v + 0.7 * v * v);
      const when = past(age),
        { at, aim, edge } = blade(when);
      const x = at.x + aim.x * (steel.from + steel.long),
        y = at.y + aim.y * (steel.from + steel.long),
        z = at.z + aim.z * (steel.from + steel.long);
      const step = tip
        ? Math.hypot(x - tip.x, y - tip.y, z - tip.z) / (age - before)
        : 0;
      tip = { x, y, z };
      before = age;
      // Units per millisecond at the tip. Only the strike itself runs white.
      const fury = smooth(260, 430, when) * (1 - smooth(900, 1100, when));
      const speed = clamp((step - 0.012) / 0.03) * (0.16 + 0.84 * fury);
      // Flames climb. The stroke of the cut hangs where the blade drew it.
      const rise = (1.1 - 1.02 * fury) * v ** 1.15;
      for (let j = 0; j <= across; j++) {
        const s = j / across,
          r = steel.from + steel.long * s,
          flutter = v * Math.sin(t * 9 + s * 11 - v * 7);
        xyz[k++] =
          at.x +
          aim.x * r +
          edge.x * steel.bow * s * s +
          rise * 0.5 +
          0.1 * flutter * (1 - 0.8 * fury);
        xyz[k++] =
          at.y +
          lift +
          aim.y * r +
          edge.y * steel.bow * s * s +
          rise * (0.62 + 0.38 * Math.sin(s * 17 + t * 5));
        xyz[k++] =
          at.z +
          aim.z * r +
          edge.z * steel.bow * s * s +
          0.07 * flutter * (1 - 0.8 * fury);
        pace[c] = speed;
        c += 4;
      }
    }
    // The first row has no history yet. Borrow the pace of the next one.
    for (let j = 0; j <= across; j++) pace[j * 4] = pace[(across + 1 + j) * 4];
    mesh.updateVerticesData("position", xyz);
    mesh.updateVerticesData("color", pace);
    material.setFloat("clockTime", t % 97);
    material.setFloat("gain", gain);
  };
}
