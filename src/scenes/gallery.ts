import { projects } from "../data/content";
import { operator } from "./operator";
import { CreateTorus } from "@babylonjs/core/Meshes/Builders/torusBuilder";
import { PBRMetallicRoughnessMaterial } from "@babylonjs/core/Materials/PBR/pbrMetallicRoughnessMaterial";
import {
  C,
  Texture,
  CreatePlane,
  group,
  place,
  box,
  lit,
  matte,
  flare,
  smooth,
  type Scene,
  type Frame,
} from "../engine/tools";
export function gallery(s: Scene, tex: Texture) {
  const frame = new PBRMetallicRoughnessMaterial("satin metal", s);
  frame.baseColor = C("#514e55");
  frame.metallic = 0.61;
  frame.roughness = 0.39;
  const side = matte(s, "side", "#33353d", 0.5);
  const orange = lit(s, "indicators", "#ff331a");
  const agents = operator(s, tex);
  const screens = [0, 2].map((i) => {
    const { short, art } = projects[i];
    const x = [2.45, 0.95, 3.45][i],
      z = 63 + 11 * i;
    const rig = group(s, short, x, 0.3, z);
    box(rig, frame, 0, 0, 0, 5.49, 3.16, 0.16);
    const panel = place(
      CreatePlane(short, { width: 5.34, height: 3.005 }, s),
      rig,
      0,
      0,
      -0.087,
    );
    const m = lit(s, short, "#000000");
    panel.material = m;
    box(rig, orange, 2.3, -1.543, -0.085, 0.28, 0.017, 0.01);
    const rings = [6.6, 7.15, 8.1].map((diameter, j) => {
      const ring = place(
        CreateTorus(
          "orbital frame",
          { diameter, thickness: j === 1 ? 0.02 : 0.055, tessellation: 88 },
          s,
        ),
        rig,
        0,
        0,
        2.6 + j * 0.39,
      );
      ring.material = j === 1 ? orange : side;
      return ring;
    });
    flare(
      rig,
      tex,
      0,
      0.2,
      0.6,
      14,
      9,
      ["#f94320", "#794fe3", "#4abbb2"][i],
      0.95,
    );
    return { rig, x, rings, z, m, art, i };
  });
  return (frame: Frame) => {
    agents(frame);
    const { p, t, portrait } = frame;
    for (const { rig, x, rings, z, m, art, i } of screens) {
      if (p > 0.26 && !m.emissiveTexture)
        m.emissiveTexture = new Texture(art.replace(".svg", ".webp"), s);
      const dist = z - s.activeCamera!.position.z;
      const away =
        i === 0 ? smooth(0.543, 0.584, p) : 1 - smooth(0.608, 0.646, p);
      rig.setEnabled(p > 0.453 && dist > -0.5 && dist < 23 && away < 1);
      if (!rig.isEnabled()) continue;
      const exit = 1 - smooth(0.35, 6, dist);
      // Keep the RevFlow rate columns clear of the portrait chapter numbers.
      const inset = i === 0 ? 0.5 * portrait : 0;
      rig.position.x = x - inset + exit * 5 + 12 * away;
      rig.position.y = 0.29 + Math.sin(t * 0.61 + z) * 0.071 + portrait * 0.48;
      rig.rotation.set(
        0.02 + 0.03 * Math.cos(t * 0.41),
        0.19 - 0.17 * portrait + exit * 0.8,
        Math.sin(t * 0.4 + z) * 0.022,
      );
      rig.scaling.setAll((0.88 - portrait * 0.04) * smooth(0.453, 0.486, p));
      rings.forEach((m, i) =>
        m.rotation.set(
          Math.PI * 0.5 + Math.sin(t * 0.3 + i) * 0.22,
          Math.cos(t * 0.26 + 2 * i) * 0.28 + p * 0.64,
          0.1,
        ),
      );
    }
  };
}
