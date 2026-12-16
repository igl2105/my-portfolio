import { CreateTube } from "@babylonjs/core/Meshes/Builders/tubeBuilder";
import {
  C,
  V,
  Texture,
  matte,
  lit,
  place,
  group,
  flare,
  ball,
  smooth,
  box,
  surface,
  Matrix,
  type Scene,
  type Frame,
} from "../engine/tools";

export function processor(s: Scene, tex: Texture, low: boolean) {
  const body = group(s, "ThreeDot processor", 2.87, 1, 132.3);
  const alloy = matte(s, "machined black alloy", "#484148", 0.72);
  alloy.emissiveColor = C("#151319");
  const contacts = matte(s, "gold contacts", "#f5ba74", 0.62);
  contacts.emissiveColor = C("#743d18");
  const face = matte(s, "die", "#242125", 0.25);
  face.emissiveTexture = new Texture("/images/processor.webp", s);
  face.emissiveTexture.anisotropicFilteringLevel = 4;
  face.diffuseTexture = face.emissiveTexture;
  face.backFaceCulling = false;
  const substrate = matte(s, "fibre laminate", "#211f23", 0.22);
  const stripe = lit(s, "power rail", "#fb3813");
  // Separate UV islands keep the etched artwork aligned over the stepped die.
  function plate(
    name: string,
    w: number,
    h: number,
    z: number,
    cut: number,
    u: number,
    v: number,
  ) {
    const xy = [
      [-w + cut, -h],
      [w - cut, -h],
      [w, -h + cut],
      [w, h - cut],
      [w - cut, h],
      [-w + cut, h],
      [-w, h - cut],
      [-w, -h + cut],
    ];
    const p = [0, 0, z],
      uv = [0.5, v],
      idx: number[] = [];
    for (const [i, [x, y]] of xy.entries()) {
      p.push(x, y, z);
      uv.push(0.5 + (u * x) / w, v + (u * y) / h);
      idx.push(0, 1 + i, 1 + ((i + 1) % 8));
    }
    surface(body, name, p, idx, face, uv);
  }
  plate("circuit board", 2.06, 2.06, 0, 0.04, 0.5, 0.5);
  box(body, substrate, 0, 0, 0.14, 4.1, 4.1, 0.27);
  box(body, stripe, 0, 0, 0.29, 4.09, 4.09, 0.035);
  box(body, alloy, 0, 0, 0.44, 4.08, 4.08, 0.25);
  box(body, alloy, 0, 0, -0.175, 2.24, 2.24, 0.34);
  box(body, stripe, 0, 0, -0.36, 2.23, 2.23, 0.025);
  box(body, substrate, 0, 0, -0.415, 2.23, 2.23, 0.09);
  plate("VV", 1.17, 1.17, -0.464, 0.117, 0.281, 0.512);
  const pins = box(body, contacts, 0, 0, 0, 1, 1, 1);
  const transforms: number[] = [];
  for (const [axis, sign] of [
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 1],
  ]) {
    for (let j = 0; j < 44; j++) {
      const k = (j - 21.5) * 0.046;
      transforms.push(
        ...Matrix.Scaling(axis ? 0.018 : 0.098, axis ? 0.098 : 0.018, 0.22)
          .setTranslation(
            V(axis ? k : sign * 1.163, axis ? sign * 1.163 : k, -0.115),
          )
          .asArray(),
      );
      transforms.push(
        ...Matrix.Scaling(axis ? 0.02 : 0.11, axis ? 0.11 : 0.02, 0.08)
          .setTranslation(
            V(
              axis ? 1.82 * k : sign * 2.077,
              axis ? sign * 2.077 : k * 1.82,
              0.11,
            ),
          )
          .asArray(),
      );
    }
  }
  pins.thinInstanceSetBuffer("matrix", new Float32Array(transforms), 16);
  const radiance = group(s, "power glow", 3, 1, 133.6);
  const back = flare(radiance, tex, 0, 0, 0, 16, 16, "#ed3615", 0.8);
  const corner = lit(s, "capacitor", "#ffa677");
  const paths = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ].map(([x, y], i) => {
    const mat = lit(s, "channel " + i, "#ff3417");
    const path = [
      [1.04, 1.04, -0.39],
      [1.21, 1.21, -0.035],
      [1.42, 1.21, -0.035],
      [1.76, 1.55, -0.035],
      [1.76, 1.78, -0.035],
      [2.06, 2.08, -0.035],
      [2.42, 2.43, 0.11],
      [3.12, 2.43, 0.32],
      [4.55, 3.86, 1.62],
    ].map(([a, b, c]) => V(a * x, b * y, c));
    const tube = place(
      CreateTube("live trace", { path, radius: 0.012, tessellation: 6 }, s),
      body,
    );
    tube.material = mat;
    const pulse = ball(body, corner, 0, 0, 0, 0.066);
    const node = ball(body, mat, 1.76 * x, 1.78 * y, -0.051, 0.095);
    for (let n = 1; n <= (low ? 2 : 5); n++) {
      const route = path
        .slice(3)
        .map((v) => v.add(V(x * n * 0.085, -y * n * 0.085, 0.055 * n)));
      place(
        CreateTube("bus", { path: route, radius: 0.009, tessellation: 4 }, s),
        body,
      ).material = n === 2 ? contacts : alloy;
    }
    return { path, mat, node, pulse };
  });
  let focus = 0;
  return ({ p, t, dt, beat, portrait: q, view }: Frame) => {
    const active = p > 0.86 && p < 1.09;
    body.setEnabled(active);
    radiance.setEnabled(active);
    if (!active) return;
    const out = smooth(1.018, 1.079, p);
    focus += (view.service + 1 - focus) * (1 - Math.exp(-dt * 6));
    body.position.set(
      2.86 - 0.42 * q + out * 6,
      1.05 + 0.12 * Math.sin(t * 0.86) + 0.45 * q,
      132.3,
    );
    body.scaling.setAll(1 - 0.31 * q);
    body.rotation.set(
      -0.33 + 0.1 * Math.sin(t * 0.47) + out * 0.8,
      0.62 -
        0.25 * q +
        0.14 * Math.sin(t * 0.65) +
        0.09 * focus +
        (p - 0.991) * 5,
      -0.19 + 0.06 * Math.cos(t * 0.48) + 0.046 * focus,
    );
    back.alpha = 0.86 + 0.13 * beat;
    for (const [i, { path, mat, node, pulse }] of paths.entries()) {
      const on = view.service === i;
      const power =
        view.service < 0
          ? 0.43 + 0.22 * Math.cos(1.9 * t + i * 1.57)
          : on
            ? 1.4
            : 0.08;
      mat.emissiveColor.set(power, 0.155 * power, 0.055 * power);
      node.scaling.setAll(on ? 1.86 : 1);
      pulse.setEnabled(view.service < 0 || on);
      const k = ((t * 0.41 + i * 0.25) % 1) * (path.length - 1),
        j = Math.floor(k);
      pulse.position
        .copyFrom(path[j])
        .addInPlace(path[j + 1].subtract(path[j]).scale(k - j));
    }
  };
}
