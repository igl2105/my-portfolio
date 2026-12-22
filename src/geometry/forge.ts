import {
  V,
  Vector3,
  surface,
  type TransformNode,
  type Material,
} from "../engine/tools";

export const iron = [0.1, 0.109, 0.13, 0.48],
  ink = [0.031, 0.032, 0.045, 0.13],
  brass = [0.47, 0.31, 0.174, 0.76],
  silver = [0.48, 0.48, 0.51, 0.89],
  wire = [0.26, 0.034, 0.025, 0.06],
  slate = [0.195, 0.2, 0.23, 0.62];
type Ring = [number, number, number, number?, number?];
const tau = Math.PI * 2;
// Batch the lamellae, trim, sockets and studs on one moving bone.
export class Forge {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  vertex(v: Vector3, tint: number[]) {
    this.positions.push(v.x, v.y, v.z);
    this.colors.push(...tint);
    return this.positions.length / 3 - 1;
  }
  strip(k: number, n: number) {
    this.indices.push(k - n - 1, k - n, k, k - n - 1, k, k - 1);
  }
  loft(rings: Ring[], tint = iron, n = 20, a = -Math.PI, b = Math.PI) {
    rings.forEach(([y, xr, zr, x = 0, z = 0], row) => {
      for (let j = 0; j <= n; j++) {
        const angle = a + ((b - a) * j) / n;
        const k = this.vertex(
          V(x + xr * Math.sin(angle), y, z - zr * Math.cos(angle)),
          tint,
        );
        if (j && row) this.strip(k, n + 1);
      }
    });
  }
  rod(a: Vector3, b: Vector3, r: number, tint = iron, end = r, n = 8) {
    const axis = b.subtract(a).normalize();
    const across = Vector3.Cross(
      axis,
      Math.abs(axis.y) > 0.9 ? V(1) : V(0, 1),
    ).normalize();
    const up = Vector3.Cross(across, axis);
    const start = this.positions.length / 3;
    for (const [p, size] of [
      [a, r],
      [b, end],
    ] as const) {
      for (let i = 0; i <= n; i++) {
        const u = (i * tau) / n;
        const k = this.vertex(
          p
            .add(across.scale(size * Math.cos(u)))
            .add(up.scale(size * Math.sin(u))),
          tint,
        );
        if (i && p === b) this.strip(k, n + 1);
      }
    }
    for (let i = 1; i < n - 1; i++) {
      const j = start + n + 1;
      this.indices.push(start, start + i + 1, start + i, j, j + i, j + i + 1);
    }
  }
  panel(edge: Vector3[], ridge: Vector3, tint = iron) {
    for (let i = 0; i < edge.length; i++) {
      const k = this.vertex(edge[i], tint);
      this.vertex(edge[(i + 1) % edge.length], tint);
      this.vertex(ridge, tint);
      this.indices.push(k, k + 1, k + 2);
    }
  }
  // Armour plates overlap towards the joint, exposing the brass lip.
  plates(
    y: number,
    h: number,
    w: number,
    d: number,
    flare: number,
    count: number,
    sectors = 12,
    a = -Math.PI,
    b = Math.PI,
  ) {
    for (let i = 0; i < count; i++) {
      const base = y + i * h,
        rx = w + i * flare,
        rz = d + i * flare;
      this.loft(
        [
          [base - h * 0.4, rx - 0.035, rz - 0.035],
          [base + h, rx - 0.02, rz - 0.02],
        ],
        ink,
        24,
        a,
        b,
      );
      for (let l = 0; l < sectors; l++) {
        const left = a + ((b - a) * l) / sectors + 0.008,
          right = a + ((b - a) * (l + 1)) / sectors - 0.008;
        this.loft(
          [
            [base - h * 0.27, rx - 0.04, rz - 0.04],
            [base + h * 0.74, rx, rz],
            [base + h * 0.88, rx - 0.009, rz - 0.009],
          ],
          l % 3 ? iron : [0.123, 0.127, 0.146, 0.46],
          3,
          left,
          right,
        );
        this.loft(
          [
            [base + h * 0.76, rx + 0.004, rz + 0.004],
            [base + h * 0.88, rx + 0.001, rz + 0.001],
          ],
          i === count - 1 ? slate : brass,
          3,
          left,
          right,
        );
        const angle = left + 0.065;
        this.rod(
          V(rx * Math.sin(angle), base + h * 0.47, -rz * Math.cos(angle)),
          V(
            (rx + 0.014) * Math.sin(angle),
            base + h * 0.47,
            -(rz + 0.014) * Math.cos(angle),
          ),
          0.015,
          brass,
          0.012,
          5,
        );
      }
    }
  }
  mesh(parent: TransformNode, name: string, material: Material) {
    const m = surface(parent, name, this.positions, this.indices, material);
    m.setVerticesData("color", this.colors, false, 4);
    m.hasVertexAlpha = false;
    return m;
  }
}
