import { V, Vector3, smooth, mix, type Frame } from "./tools";
import type { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
// Progress, eye, point of interest, roll and field of view in radians.
const path = [
  [0, 0, 0, 0, 0, 0, 10, 0, 0.88],
  [0.052, -0.52, 0.18, 2, 0.05, 0.1, 10, -0.035, 0.86],
  [0.105, -1.4, 1.2, 7.6, -0.6, 0.6, 14, -0.12, 0.98],
  [0.15, -1, 2.85, 15, -0.1, -0.25, 24, 0.04, 1.03],
  [0.21, 0.55, 0.48, 20, 0.7, 0.1, 28, 0.015, 0.85],
  [0.256, 1.0, -0.8, 22.8, 1.3, 0.35, 29, 0.075, 0.94],
  [0.3, 0.32, 0.42, 32, 1.5, 0.5, 40, 0.1, 1.06],
  [0.386, 2.4, 1.05, 39, 1.52, 0.13, 47, -0.04, 0.91],
  [0.423, 2.67, 1.15, 41.05, 2.48, 0.25, 47, -0.095, 0.91],
  [0.448, 2.35, 0.8, 43.6, 1.22, -0.85, 49, -0.17, 0.99],
  [0.462, 1.62, -0.27, 45.58, 1.04, -1.68, 51, -0.12, 1.08],
  [0.478, 0.93, -1.03, 48.29, 0.72, -0.71, 55, 0.085, 1.1],
  [0.5, -0.35, 0.27, 51.55, 0.3, 0.1, 60, 0.055, 1],
  [0.528, 0, 0.25, 55, 0, 0.18, 63, 0, 0.89],
  [0.562, 0.9, -0.5, 59, -0.5, 0.1, 67, -0.08, 1.02],
  [0.596, -1.5, 0.3, 66, -1.5, 0.2, 74, 0, 0.89],
  [0.629, -0.6, 1.6, 70, 0.45, 0.35, 79, 0.09, 1.04],
  [0.662, 1, 0.3, 77, 1, 0.2, 85, 0, 0.89],
  [0.7, 0.6, 1.2, 83.5, 0.5, 1, 94, -0.08, 1.03],
  [0.753, -0.55, 4.2, 90, 0, 0.68, 102, -0.03, 0.87],
  [0.791, 0, 3.65, 92.3, 0, 0.68, 102.3, 0, 0.84],
  [0.836, 0.1, 4.9, 94.2, 0.2, 0.64, 102, 0.02, 0.93],
  [0.9, -1, 2, 108, 0, 1.7, 119, -0.08, 0.94],
  [0.953, -0.55, 1.9, 119, 0, 1, 132, -0.03, 0.87],
  [0.991, 0, 1, 122.9, 0, 1, 132.3, 0, 0.9],
  [1.036, 0.1, 0.5, 124.6, 0.2, 1.1, 132, 0.02, 0.93],
  [1.075, -0.62, 3.4, 133, -0.25, 2.1, 143, 0.07, 1.02],
  [1.129, 0, 2.6, 143, 0, 2, 152, 0, 0.94],
  [1.184, -1, 1.4, 152, 0, 1, 161, -0.06, 1.05],
  [1.235, 0.5, 1.5, 161.2, 0, 1.25, 171, 0.03, 0.95],
  [1.3, 0, 1, 162.8, 0, 1, 171.5, 0, 0.9],
];
export function track(p: number, k: number) {
  let i = 0;
  while (i < path.length - 2 && p > path[i + 1][0]) i++;
  const a = path[Math.max(i - 1, 0)],
    b = path[i],
    c = path[i + 1],
    d = path[Math.min(path.length - 1, i + 2)];
  const u = (p - b[0]) / (c[0] - b[0]);
  // Keep the camera on its existing marks. Limit axial tangents where the
  // dolly slows down so it cannot overshoot and back up between keyframes.
  const slope = (l: number[], m: number[], r: number[]) => {
    let tangent = (r[k] - l[k]) / (r[0] - l[0]);
    if (l !== m && m !== r && (k === 3 || k === 6 || k === 8)) {
      const incoming = (m[k] - l[k]) / (m[0] - l[0]);
      const outgoing = (r[k] - m[k]) / (r[0] - m[0]);
      tangent =
        incoming * outgoing <= 0 ? 0 : 2 / (1 / incoming + 1 / outgoing);
    }
    const hold = [0.528, 0.596, 0.662, 0.791, 0.991, 1.129].includes(m[0]);
    return tangent * (c[0] - b[0]) * (hold ? 0.18 : 0.84);
  };
  return (
    mix(b[k], c[k], u * u * (3 - 2 * u)) +
    u * (1 - u) * ((1 - u) * slope(a, b, c) - u * slope(b, c, d))
  );
}
export function dolly(camera: FreeCamera, f: Frame, mouse: Vector3) {
  const { p, t, portrait: q } = f;
  const x = track(p, 1),
    y = track(p, 2),
    z = track(p, 3);
  // Keep both camera paths on the same side of the disk at entry, and
  // converge on the same gap in the fire regardless of screen shape.
  const crossing = smooth(0.39, 0.456, p) * (1 - smooth(0.48, 0.528, p));
  const framing = q * (1 - crossing);
  const home = smooth(0.694, 0.754, p) * (1 - smooth(0.837, 0.885, p));
  const project = smooth(0.48, 0.52, p) * (1 - smooth(0.67, 0.72, p));
  const move = (1 - project * 0.7) * (1 - 0.89 * crossing);
  camera.position.set(
    x + move * (mouse.x * 0.23 + 0.055 * Math.sin(t * 0.4)),
    y + move * (0.15 * mouse.y + 0.05 * Math.cos(t * 0.44)),
    z - framing * (mix(2.3, 5, project) + 2.6 * home),
  );
  const target = V(
    track(p, 4) +
      framing * (mix(2.45, 2, project) + 0.2 * home) +
      0.08 * mouse.x,
    track(p, 5) -
      framing *
        (mix(1.75, 2, project) + 0.96 * home + 0.18 * smooth(1.2, 1.28, p)) +
      0.06 * mouse.y,
    track(p, 6),
  );
  camera.setTarget(target);
  camera.rotation.z = track(p, 7);
  const widening = smooth(0.025, 0.45, f.speed) * mix(0.065, 0.035, framing);
  camera.fov = track(p, 8) + 0.12 * q + widening;
}
