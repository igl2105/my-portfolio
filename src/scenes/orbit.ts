// In world coordinates. The camera and the thread both cross the near
// left quadrant of this inclined disk, outside the opaque central sphere.
export const horizon = { x: 4.35, y: 0.45, z: 47.8, radius: 1.82 };
export const annulus = { inner: 1.04, outer: 4.04 };
export const tiltX = 0.19,
  tiltZ = 0.092;
export const diskHeight = (x: number, z: number) => tiltX * x + tiltZ * z;
export const angularSpeed = (radius: number) => 1.18 / Math.pow(radius, 1.5);
