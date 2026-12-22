import {
  V,
  Vector3,
  group,
  place,
  lit,
  flare,
  random,
  smooth,
  mix,
  surface,
  DynamicTexture,
  CreatePlane,
  type Scene,
  type Frame,
  type Texture,
  type TransformNode,
} from "../engine/tools";
import { createSlash, type Slash } from "./slash";
import { Forge, iron, slate, silver, wire } from "../geometry/forge";
import { warrior } from "../geometry/ronin";
import { slashArc } from "../geometry/slashArc";
import { burst } from "../geometry/burst";
import { body, cube, sink, slope, split } from "../geometry/kata";
import { steel } from "../shaders/steel";

function engraving(s: Scene) {
  const label = new DynamicTexture("engraved title", 512, s, true);
  const c = label.getContext() as CanvasRenderingContext2D;
  const wash = c.createLinearGradient(0, 0, 180, 512);
  wash.addColorStop(0, "#4a4850");
  wash.addColorStop(0.32, "#27252c");
  wash.addColorStop(1, "#14151a");
  c.fillStyle = wash;
  c.fillRect(0, 0, 512, 512);
  const rand = random(114);
  for (let i = 0; i < 38000; i++) {
    const x = rand() * 512,
      y = rand() * 512;
    c.fillStyle = rand() < 0.5 ? "#ffffff0d" : "#00000031";
    c.fillRect(x, y, rand() * 4, rand() * 2);
    if (i % 167 === 0) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (rand() - 0.5) * 80, y + (rand() - 0.5) * 120);
      c.strokeStyle = "#ffffff17";
      c.lineWidth = 0.7;
      c.stroke();
    }
  }
  c.textAlign = "center";
  c.font = "bold 80px Arial";
  for (const [color, dy] of [
    ["#000000", 3],
    ["#fff6ef", -1],
    ["#c3b8af", 0],
  ] as const) {
    c.fillStyle = color;
    c.fillText("SOFTWARE", 256, 300 + dy, 452);
  }
  label.update();
  const mat = lit(s, "brushed face", "#000000");
  mat.emissiveTexture = label;
  mat.backFaceCulling = false;
  return mat;
}

function software(
  root: TransformNode,
  metal: ReturnType<typeof steel>,
  tex: Texture,
  low: boolean,
) {
  const s = root.getScene(),
    face = engraving(s);
  const block = place(
    group(s, "SOFTWARE", 0, 0, 0),
    root,
    cube.x,
    cube.y,
    cube.z,
  );
  // The sword runs through the lettering and leaves half of it on each piece.
  const { r, d } = cube,
    cut = (x: number) => sink + slope * x;
  const hot = lit(s, "heated circuits", "#ff3d16");
  hot.backFaceCulling = false;
  const rand = random(21);
  const parts = [-1, 1].map((sign) => {
    const half = place(group(s, sign > 0 ? "lid" : "base", 0, 0, 0), block);
    const body = new Forge(),
      traces = new Forge();
    const rim = (x: number, z: number) => V(x, cut(x), z),
      corner = (x: number, z: number) => V(x, r * sign, z);
    const a = rim(-r, -d),
      b = rim(r, -d),
      c = corner(r, -d),
      e = corner(-r, -d);
    const corners = [a, b, c, e];
    const front = surface(
      half,
      "engraved face",
      corners.flatMap((v) => v.asArray()),
      [0, 1, 2, 2, 3, 0],
      face,
      corners.flatMap((v) => [(v.x + r) / (2 * r), (v.y + r) / (2 * r)]),
    );
    front.applyFog = false;
    for (let j = 0; j < 4; j++) {
      const start = corners[j],
        end = corners[(j + 1) % 4];
      const back = end.add(V(0, 0, 2 * d)),
        backStart = start.add(V(0, 0, 2 * d));
      body.panel(
        [start, end, back, backStart],
        start.add(back).scale(0.5),
        j === 0 ? iron : slate,
      );
      if (j !== 0) body.rod(start, end, 0.014, silver);
      body.rod(start, backStart, 0.014, slate);
      if (j >= 2) {
        const x = start.x * 0.935,
          y = start.y * 0.935;
        body.rod(V(x, y, -d), V(x, y, -d - 0.018), 0.023, iron);
      }
    }
    body.panel(
      corners.map((v) => v.add(V(0, 0, 2 * d))),
      V(0, sign * 0.46, d),
      iron,
    );
    const offset = V(0, -0.022 * sign, -0.009);
    traces.rod(a.add(offset), b.add(offset), 0.012, wire);
    for (let j = 0; j < 39; j++) {
      const x = rand() * 1.61 - 0.805,
        z = rand() * 1.23 - 0.68;
      const point = (x: number, z: number) => rim(x, z).add(offset);
      const path = [
        point(x, z),
        point(x, z - 0.12),
        point(x + 0.09, z - 0.21),
        point(x + 0.09, -d),
      ];
      for (let k = 1; k < 4; k++)
        traces.rod(path[k - 1], path[k], 0.006, wire, undefined, 4);
    }
    body.mesh(half, "machined casing", metal);
    const glow = traces.mesh(half, "circuit cut", hot);
    // The cooling edge on the engraved side, and the light it throws.
    const rimlight = flare(
      half,
      tex,
      0,
      0,
      -d - 0.06,
      2.5,
      0.34,
      "#ff2410",
      0,
      false,
    );
    const ember = flare(
      half,
      tex,
      0,
      0,
      -d - 0.07,
      2.3,
      0.15,
      "#ffd2b0",
      0,
      false,
    );
    for (const mesh of half.getChildMeshes())
      if (mesh.material === rimlight || mesh.material === ember) {
        mesh.position.y = sink;
        mesh.rotation.z = Math.atan(slope);
      }
    return { half, glow, rimlight, ember };
  });
  const hit = burst(block, metal, tex, low);
  return (p: number, t: number, { pose, since, silent }: Slash) => {
    const warmup = t === 0;
    const pass = smooth(0.239, 0.286, p),
      cooled = 1 - smooth(0.23, 0.277, p);
    // The halves hold together while the seam burns, crack, then drift apart.
    const struck = smooth(0, 40, since),
      opened = pose - split;
    const crack = smooth(0, 130, opened),
      part = 1 - (1 - Math.min(1, Math.max(0, opened / 1500))) ** 3;
    const waiting = 1 - smooth(-900, -200, pose);
    const jolt =
      since > 0 && !silent ? Math.exp(-since / 85) * Math.sin(since / 13) : 0;
    block.position.set(
      cube.x - 0.1 * struck * (1 - part) - 0.07 * jolt,
      cube.y + 0.05 * waiting * Math.sin(t * 1.3) + 0.05 * jolt,
      cube.z,
    );
    block.rotation.z = -0.02 * jolt;
    const eye = Vector3.TransformCoordinates(
      s.activeCamera!.position,
      block.computeWorldMatrix(true).clone().invert(),
    );
    const flash = hit(since, opened, silent, eye, warmup);
    const heat =
      struck *
      cooled *
      (0.62 + 0.38 * Math.exp(-Math.max(0, since - 900) / 900)) *
      (0.93 + 0.07 * Math.sin(t * 21));
    parts.forEach(({ half, glow, rimlight, ember }, i) => {
      glow.setEnabled(since > 0 || warmup);
      rimlight.alpha = 0.78 * heat;
      ember.alpha = Math.min(1, 1.05 * heat);
      const hover = part * 0.035 * Math.sin(t * 1.1 + i * 2.4);
      half.position.set(
        i
          ? -0.035 * crack - 0.26 * part - pass * 3
          : 0.035 * crack + 0.28 * part + pass * 0.72,
        i
          ? 0.04 * crack + 0.5 * part + hover + pass * 4
          : -0.04 * crack - 0.36 * part + hover - pass * 3,
        i ? 0.16 * part : -0.1 * part,
      );
      half.rotation.set(
        i ? 0.1 * part : -0.16 * part,
        i ? 0.16 * part : -0.08 * part,
        i
          ? 0.03 * crack + 0.17 * part + 0.55 * pass
          : -0.03 * crack - 0.21 * part - 0.42 * pass,
      );
    });
    return { heat, flash };
  };
}

// Grit thrown up where a foot pushes off or lands.
function dust(root: TransformNode, tex: Texture) {
  const puffs = [
    [240, 2.55, 1.5, 1],
    [300, 2.95, 1.6, 0.8],
    [520, -0.84, -0.66, 1.1],
    [560, -1.35, -0.8, 0.9],
    [610, -0.4, -0.72, 0.8],
    [780, 1.72, 0.84, 0.8],
  ].map(([when, x, z, size]) => ({
    when,
    size,
    x,
    haze: flare(root, tex, x, 0.2, z, 1, 1, "#8b97a8", 0),
  }));
  const meshes = puffs.map(({ haze }) =>
    root.getChildMeshes().find((m) => m.material === haze)!,
  );
  return ({ pose, silent }: Slash) =>
    puffs.forEach(({ when, size, x, haze }, i) => {
      const age = silent ? -1 : pose - when,
        u = Math.min(1, Math.max(0, age / 620)),
        out = 1 - (1 - u) ** 2.4;
      haze.alpha = age > 0 ? 0.3 * (1 - u) ** 1.6 : 0;
      meshes[i].scaling.set(size * (0.7 + 2.9 * out), size * (0.4 + out), 1);
      meshes[i].position.x = x + 0.5 * out * (i % 2 ? 1 : -1);
      meshes[i].position.y = 0.12 + 0.34 * out * size;
    });
}

export function ronin(scene: Scene, tex: Texture, low: boolean) {
  const root = group(scene, "Cyber Ronin", 4.1, -2.89, 29);
  const metal = steel(scene);
  const slash = createSlash();
  const pose = warrior(root, metal, tex, low),
    slice = software(root, metal, tex, low),
    trail = slashArc(root, low),
    grit = dust(root, tex);
  // Under the cube, each foot and the body.
  const shadows = [
    [3.9, 2.5],
    [2.5, 1.8],
    [2.5, 1.8],
    [6.5, 3.6],
  ].map(([w, h]) => {
    const shadow = place(
      CreatePlane("contact shadow", { width: w, height: h }, scene),
      root,
      cube.x,
      -0.007,
      cube.z - 0.2,
    );
    shadow.rotation.x = Math.PI / 2;
    const mat = lit(scene, "shadow", "#010104");
    mat.backFaceCulling = false;
    mat.opacityTexture = tex;
    mat.alpha = 0.99;
    shadow.material = mat;
    return shadow;
  });
  const reflection = flare(
    root,
    tex,
    -3.19,
    0.038,
    -2.58,
    3.9,
    0.3,
    "#ff3915",
    0,
  );
  let fire = 1;
  return ({ p, t, dt, portrait: q }: Frame) => {
    const cut = slash(p, performance.now());
    root.setEnabled(p > 0.093 && p < 0.303);
    if (!root.isEnabled()) return;
    const arrive = smooth(0.093, 0.144, p),
      leave = smooth(0.244, 0.301, p);
    const entry = 1 - smooth(0.164, 0.211, p);
    const camera = scene.activeCamera!,
      aspect = scene.getEngine().getAspectRatio(camera);
    const narrow = aspect > 1.1 ? 1 - smooth(1.05, 1.58, aspect) : 0;
    const shift = 0.29 * smooth(0.205, 0.237, p) * (1 - q);
    // Give the run-up room on the right, then settle on the cube.
    const { hips, feet } = body(cut.pose),
      stride = (hips[0] - 0.2) / 2;
    root.position.set(
      mix(3.98, 4.03, q) +
        5.3 * leave -
        0.5 * narrow +
        shift -
        stride * mix(0.16, 0.5, q),
      mix(-2.58, -1.82, q) -
        (1 - arrive) * 8 -
        entry * (2.01 - 0.82 * q) +
        0.28 * narrow,
      29.35,
    );
    root.scaling.setAll(mix(0.87, 0.6, q) - 0.17 * narrow);
    const lift = pose(t, cut);
    [
      [cube.x, cube.z - 0.2, 0],
      [feet[0][0], feet[0][1], feet[0][3]],
      [feet[1][0], feet[1][1], feet[1][3]],
      [hips[0], hips[2], hips[1] - 1.6],
    ].forEach(([x, z, height], i) => {
      shadows[i].position.x = x;
      shadows[i].position.z = z;
      shadows[i].visibility = i ? 1 - Math.min(0.75, height * 0.8) : 0.8;
    });
    const { heat, flash } = slice(p, t, cut);
    // Low flame on guard, full heat through the cut, embers afterwards.
    const burn =
      0.62 +
      0.38 * smooth(60, 330, cut.pose) -
      0.52 * smooth(1530, 2130, cut.pose);
    // Played backwards the sword stays cold, then catches again on guard.
    fire +=
      ((cut.silent ? 0 : 1) - fire) *
      (1 - Math.exp(-dt * (cut.silent ? 30 : 4)));
    trail(t, cut, t === 0 ? 1 : fire * burn * (1 - leave), lift);
    grit(cut);
    reflection.alpha = Math.min(1, heat * 0.5 + flash * 0.9);
    // A short knock on the lens when the edge lands and again as he skids.
    if (!cut.silent && cut.since > 0 && cut.since < 700) {
      const kick = 0.085 * Math.exp(-cut.since / 110) * (1 - 0.4 * q);
      camera.position.x += kick * Math.sin(cut.since * 0.083);
      camera.position.y += kick * Math.cos(cut.since * 0.117);
    }
    metal.setVector3("eye", camera.position);
    metal.setFloat("heat", heat + 5.5 * flash);
  };
}
