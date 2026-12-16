import {
  C,
  group,
  matte,
  Texture,
  flare,
  surface,
  smooth,
  type Scene,
  type TransformNode,
  type Material,
  type Frame,
} from "../engine/tools";

// Revolve a cross section in the lens's axial plane. Each annulus has its
// own depth, sidewall normals and pivot, so the camera can fly past the rim.
export function optic(
  s: Scene,
  tex: Texture,
  low: boolean,
  environment: Texture,
) {
  const root = group(s, "eagle optic", 3.1, 0.4, 28.6);
  const atlas = new Texture("/images/iris.webp", s);
  atlas.anisotropicFilteringLevel = 4;
  const steel = matte(s, "machined titanium", "#888891", 0.75);
  steel.reflectionTexture = environment;
  steel.specularPower = 48;
  steel.emissiveColor = C("#181619");
  const carbon = matte(s, "anodized barrel", "#25252a", 0.4);
  carbon.emissiveColor = C("#08080a");
  const brass = matte(s, "focus rail", "#b17840", 0.63);
  brass.emissiveColor = C("#371607");
  const glass = matte(s, "cornea", "#171717", 0.22);
  glass.diffuseTexture = atlas;
  glass.emissiveTexture = atlas;
  glass.specularPower = 140;
  const dial = matte(s, "engraved face", "#424242", 0.34);
  dial.diffuseTexture = atlas;
  dial.emissiveTexture = atlas;
  dial.emissiveTexture.level = 0.92;
  dial.specularPower = 75;
  type Profile = [number, number][];
  function lathe(
    name: string,
    parent: TransformNode,
    material: Material,
    profile: Profile,
    flutes = 0,
  ) {
    const vertices: number[] = [],
      idx: number[] = [],
      uv: number[] = [];
    const count = flutes ? flutes * 4 : low ? 96 : 160;
    for (const [row, [r, z]] of profile.entries()) {
      for (let i = 0; i <= count; i++) {
        const a = (2 * Math.PI * i) / count;
        const radius = r + (flutes ? 0.006 * Math.cos(flutes * a) : 0);
        const x = radius * Math.cos(a),
          y = radius * Math.sin(a);
        vertices.push(x, y, z);
        uv.push((623 + x * 607) / 1254, 1 - (622 - y * 607) / 1254);
        if (row && i) {
          const n = row * (count + 1) + i;
          idx.push(n - count - 2, n - 1, n, n - count - 2, n, n - count - 1);
        }
      }
    }
    const mesh = surface(parent, name, vertices, idx, material, uv);
    material.backFaceCulling = false;
    return mesh;
  }
  const dome: Profile = Array.from({ length: 25 }, (_, j) => {
    const r = (0.641 * j) / 24;
    return [r, -0.135 - 0.22 * Math.sqrt(1 - (r / 0.69) ** 2)];
  });
  lathe("amber lens", root, glass, dome);
  lathe("lens seal", root, carbon, [
    [0.631, -0.23],
    [0.646, -0.245],
    [0.656, -0.232],
    [0.657, 0.1],
  ]);
  const aperture = lathe("iris blades", root, dial, [
    [0.639, -0.236],
    [0.654, -0.247],
    [0.735, -0.256],
    [0.749, -0.25],
    [0.751, -0.1],
  ]);
  const focus = lathe("focus scale", root, dial, [
    [0.746, -0.247],
    [0.753, -0.274],
    [0.792, -0.275],
    [0.8, -0.298],
    [0.851, -0.3],
    [0.857, -0.16],
  ]);
  const front = lathe("front bezel", root, dial, [
    [0.851, -0.192],
    [0.9, -0.201],
    [0.927, -0.255],
    [0.935, -0.314],
    [0.986, -0.315],
    [1, -0.291],
    [1, -0.248],
  ]);
  lathe("underlay", root, carbon, [
    [0, 0],
    [0.87, 0],
    [0.87, -0.18],
    [0.98, -0.18],
    [0.98, 0.28],
    [0.88, 0.34],
    [0.84, 0.47],
    [0.64, 0.63],
    [0.45, 0.74],
    [0, 0.78],
  ]);
  function band(
    name: string,
    r: number,
    z: number,
    w: number,
    mat: Material,
    teeth = 0,
  ) {
    const bevel = Math.min(w / 4, 0.015);
    return lathe(
      name,
      root,
      mat,
      [
        [r - 0.06, z],
        [r - bevel, z],
        [r, z + bevel],
        [r, z + w - bevel],
        [r - bevel, z + w],
        [r - 0.06, z + w],
      ],
      teeth,
    );
  }
  band("lip", 1, -0.255, 0.056, steel);
  band("gasket", 0.989, -0.2, 0.068, carbon);
  band("copper", 1, -0.146, 0.018, brass);
  const grip = band(
    "knurled focus ring",
    1.006,
    -0.107,
    0.26,
    carbon,
    low ? 88 : 156,
  );
  band("rim", 1, 0.167, 0.043, steel);
  band("seal", 0.993, 0.225, 0.027, brass);
  band("rear bevel", 0.98, 0.261, 0.074, steel);
  band("mount", 0.877, 0.355, 0.118, carbon, 80);
  band("optical housing", 0.845, 0.476, 0.047, steel);
  band("rear grip", 0.738, 0.538, 0.09, carbon, 94);
  const bloom = flare(root, tex, 0, 0, 1.18, 8, 8, "#ff4516", 0.94);
  return ({ p, t, portrait, beat }: Frame) => {
    root.setEnabled(p > 0.075 && p < 0.34);
    if (!root.isEnabled()) return;
    const approach = smooth(0.12, 0.216, p),
      exit = smooth(0.219, 0.296, p);
    const phase = t * 0.43;
    root.position.set(
      3.13 + exit * 1.08,
      0.39 + 0.09 * Math.sin(phase * 2) + 0.22 * portrait,
      28.6,
    );
    root.scaling.setAll((1.89 - 0.25 * portrait) * (1 - 0.14 * exit));
    root.rotation.set(
      0.15 - 0.24 * approach - 0.23 * exit + 0.045 * Math.sin(phase),
      1.17 -
        0.63 * approach -
        0.95 * exit +
        0.05 * Math.cos(phase) -
        0.28 * portrait,
      -0.22 + 0.24 * approach,
    );
    aperture.rotation.z =
      0.24 * Math.cos(phase * 2) + approach * 1.35 - exit * 2.1;
    focus.rotation.z = grip.rotation.z =
      -phase * 0.43 - approach * 2.9 + exit * 4.3;
    front.rotation.z = 0.07 * Math.sin(phase) + exit * 0.63;
    bloom.alpha = 0.82 + beat * 0.16;
  };
}
