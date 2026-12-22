import { V, lit, random, smooth, type TransformNode } from "../engine/tools";
import { Forge } from "./forge";
import { angularSpeed, diskHeight } from "../scenes/orbit";

// Both faces of the disk remain visible during the crossing. The sphere
// occludes the far side via the same depth buffer as the red filament.
export function embers(parent: TransformNode, low: boolean) {
  const rand = random(761);
  const trails = new Forge();
  const sections = 6;
  const particles = Array.from({ length: low ? 68 : 156 }, () => {
    const radius = 1.08 + rand() ** 1.3 * 2.18;
    const speed = angularSpeed(radius);
    const h = (rand() - 0.5) * 0.44;
    const phase = rand() * Math.PI * 2;
    const width = 0.003 + rand() ** 3 * 0.008;
    const length = (0.023 + rand() ** 3 * 0.235) * speed;
    for (let k = 0; k <= sections; k++) {
      const tint = [1, 0.25 + width * 37, 0.09, 0.84 * (1 - k / sections) ** 2];
      trails.vertex(V(), tint);
      const j = trails.vertex(V(), tint);
      if (k) trails.strip(j, 2);
    }
    return { radius, speed, h, phase, width, length };
  });
  const mat = lit(parent.getScene(), "Incandescent dust", "#ffb55d");
  mat.disableDepthWrite = true;
  mat.alphaMode = 1;
  mat.backFaceCulling = false;
  const mesh = trails.mesh(parent, "Orbital filaments", mat);
  mesh.alwaysSelectAsActiveMesh = true;
  mesh.hasVertexAlpha = true;
  mesh.applyFog = false;
  mesh.alphaIndex = -1;
  const positions = new Float32Array(trails.positions.length);
  mesh.setVerticesData("position", positions, true);
  return (t: number, opacity: number) => {
    mat.alpha = opacity;
    let j = 0;
    for (const { radius, speed, h, phase, width, length } of particles) {
      const angle = t * speed + phase;
      const size = width * (1 - smooth(2.55, 3.4, radius));
      for (let k = 0; k <= sections; k++) {
        const a = angle - (length * k) / sections;
        const x = radius * Math.cos(a);
        const z = radius * Math.sin(a);
        const y = diskHeight(x, z) + h;
        const w = size * (1 - k / sections);
        positions[j++] = x;
        positions[j++] = y - w;
        positions[j++] = z;
        positions[j++] = x;
        positions[j++] = y + w;
        positions[j++] = z;
      }
    }
    mesh.updateVerticesData("position", positions);
  };
}
