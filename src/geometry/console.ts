import {
  V,
  Vector3,
  lit,
  random,
  DynamicTexture,
  flare,
  surface,
  group,
  place,
  type Scene,
  type TransformNode,
  type Material,
  type Texture,
} from "../engine/tools";
import { cast, hinge, touchPoint } from "./operator";
import { Forge, ink, iron, slate, silver } from "./forge";

function display(s: Scene) {
  const tex = new DynamicTexture(
    "finance console",
    { width: 768, height: 512 },
    s,
    true,
  );
  const c = tex.getContext() as CanvasRenderingContext2D;
  const gloss = c.createLinearGradient(0, 0, 768, 440);
  gloss.addColorStop(0, "#49392e");
  gloss.addColorStop(0.39, "#191519");
  gloss.addColorStop(0.72, "#342524");
  gloss.addColorStop(1, "#141016");
  c.fillStyle = gloss;
  c.fillRect(0, 0, 768, 512);
  const amber = "#ffb877";
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    color = "#ffe2cd",
  ) {
    c.font = "bold " + size + "px Arial";
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  label("INVOICES", 36, 50, 21);
  label("DRAFT QUEUE", 308, 50, 17, amber);
  label("MCP", 659, 50, 16);
  c.fillStyle = "#e0b89c6e";
  c.fillRect(36, 69, 684, 2);
  const rng = random(100);
  for (let i = 0; i < 9; i++) {
    const y = 101 + 40 * i;
    c.fillStyle = i === 3 ? "#935c3f" : "#93634b45";
    c.fillRect(35, y, 225, 31);
    c.fillStyle = "#ffd4ad9f";
    c.fillRect(46, y + 13, 82 + rng() * 46, 5);
    c.fillStyle = amber;
    c.fillRect(212, y + 13, 36, 5);
  }
  for (let i = 0; i < 12; i++) {
    c.fillStyle = "#ffba8c36";
    c.fillRect(310 + 37 * i, 92, 1, 160);
    c.fillRect(310, 94 + 14 * i, 409, 1);
    const h = 26 + rng() * 65;
    c.fillStyle = "#ecba92";
    c.fillRect(310 + i * 13, 447 - h, 9, h);
  }
  c.beginPath();
  for (let j = 0; j <= 120; j++) {
    const y = 213 - 45 * Math.sin(j * 0.15) - j * 0.55 + rng() * 35;
    c.lineTo(310 + j * 3.41, y);
  }
  c.strokeStyle = "#ffc58e";
  c.lineWidth = 3;
  c.stroke();
  c.strokeStyle = amber;
  c.strokeRect(307, 281, 255, 52);
  label("PREPARE DRAFT", 337, 315, 22);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = "#b18972";
    c.fillRect(510, 362 + 20 * i, 140 + 48 * rng(), 4);
  }
  tex.update();
  return tex;
}

function paper(s: Scene) {
  const sheet = new DynamicTexture(
    "sample invoice",
    { width: 512, height: 704 },
    s,
    true,
  );
  const c = sheet.getContext() as CanvasRenderingContext2D;
  const gradient = c.createLinearGradient(0, 0, 390, 670);
  gradient.addColorStop(0, "#b79b87");
  gradient.addColorStop(0.2, "#f2dfc8");
  gradient.addColorStop(0.6, "#c3ab96");
  gradient.addColorStop(0.91, "#f3e1ca");
  gradient.addColorStop(1, "#cab7a1");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 512, 704);
  const rng = random(402);
  c.fillStyle = "#4833281a";
  for (let i = 0; i < 28000; i++)
    c.fillRect(rng() * 512, rng() * 704, 1.6, 1.4);
  c.fillStyle = "#30201b";
  c.font = "bold 86px Georgia";
  c.fillText("DRAFT", 35, 116);
  c.font = "bold 21px Arial";
  c.fillText("INVOICE", 39, 172);
  c.font = "16px monospace";
  c.fillText("SAMPLE", 406, 172);
  c.fillRect(39, 140, 434, 3);
  c.fillStyle = "#6b5546";
  c.fillRect(39, 217, 434, 49);
  c.fillStyle = "#fae5d4";
  c.font = "bold 18px Arial";
  c.fillText("ITEM", 52, 248);
  c.fillText("QTY", 268, 248);
  c.fillText("AMOUNT", 369, 248);
  c.fillStyle = "#49332c";
  c.font = "20px Georgia";
  for (const [index, row] of [
    ["Services", "1", "4,500.00"],
    ["Processing", "1", "350.00"],
    ["Platform", "1", "125.00"],
  ].entries()) {
    const y = 306 + index * 59;
    c.fillText(row[0], 51, y);
    c.fillText(row[1], 278, y);
    c.fillText(row[2], 382, y);
    c.fillRect(39, y + 18, 434, 1.6);
  }
  for (const x of [39, 244, 332, 472]) c.fillRect(x, 266, 1.1, 176);
  c.font = "bold 24px Georgia";
  c.fillText("Total", 48, 496);
  c.fillText("4,975.00", 367, 496);
  c.fillRect(39, 525, 434, 2);
  c.fillStyle = "#74402a";
  c.font = "bold 17px Arial";
  c.fillText("PENDING HUMAN REVIEW", 39, 592);
  for (const [i, w] of [171, 254, 123].entries())
    c.fillRect(39, 622 + 12 * i, w, 2);
  sheet.update();
  return sheet;
}

function tabletop(parent: TransformNode, x: number, z: number) {
  const s = parent.getScene();
  const finish = new DynamicTexture(
    "brushed bronze",
    { width: 1024, height: 256 },
    s,
    true,
  );
  const ctx = finish.getContext() as CanvasRenderingContext2D;
  const stripe = ctx.createLinearGradient(0, 0, 1024, 0);
  const stops = [
    "#29211e",
    "#0e0c0e",
    "#3d302b",
    "#211613",
    "#100f0f",
    "#704735",
    "#463734",
    "#b09885",
    "#171619",
    "#271716",
    "#100e0f",
  ];
  stops.forEach((value, i) =>
    stripe.addColorStop(i / (stops.length - 1), value),
  );
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 0, 1024, 256);
  const noise = random(2483);
  for (let i = 0; i < 2700; i++) {
    ctx.fillStyle = "rgba(0,0,0," + noise() * 0.18 + ")";
    ctx.fillRect(noise() * 1024, noise() * 256, 1, noise() * 211);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, 256);
  shade.addColorStop(0, "#130e0d64");
  shade.addColorStop(0.67, "#100b09e0");
  shade.addColorStop(0.89, "#32272224");
  shade.addColorStop(1, "#e2734329");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1024, 256);
  finish.update();
  const material = lit(s, "worktop", "#000000");
  material.emissiveTexture = finish;
  material.backFaceCulling = false;
  const pos = [x, -314, z],
    uv = [0.5, 0.5],
    indices: number[] = [];
  for (let j = 0; j <= 128; j++) {
    const u = Math.sin((j * Math.PI) / 64),
      v = Math.cos((j * Math.PI) / 64);
    pos.push(x + 741 * u, -314, z + 320 * v);
    uv.push(0.5 + 0.499 * u, 0.5 + 0.499 * v);
    if (j) indices.push(0, j, j + 1);
  }
  surface(parent, "polished bronze work surface", pos, indices, material, uv);
}

export function workstation(
  parent: TransformNode,
  metal: Material,
  tex: Texture,
) {
  const s = parent.getScene(),
    desk = new Forge(),
    trim = new Forge();
  const x = 420,
    z = 42;
  tabletop(parent, x, z);
  desk.loft(
    [
      [-314, 740, 320, x, z],
      [-318, 748, 324, x, z],
      [-355, 748, 324, x, z],
      [-361, 743, 320, x, z],
      [-361, 695, 285, x, z],
    ],
    ink,
    112,
  );
  desk.loft(
    [
      [-315, 743, 322, x, z],
      [-318, 749, 325, x, z],
    ],
    slate,
    112,
  );
  desk.loft(
    [
      [-363, 713, 295, x, z],
      [-381, 707, 288, x, z],
      [-386, 680, 276, x, z],
      [-562, 600, 199, x, z],
      [-569, 579, 193, x, z],
      [-569, 0, 0, x, z],
    ],
    ink,
    112,
  );
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    const start = V(x + 679 * Math.sin(a), -387, z + 278 * Math.cos(a));
    const end = V(x + 605 * Math.sin(a), -549, z + 206 * Math.cos(a));
    desk.rod(start, end, 11, ink, 9, 7);
    desk.rod(start, Vector3.Lerp(start, end, 0.13), 13, iron, 11);
  }
  trim.loft(
    [
      [-356, 748, 325, x, z],
      [-359, 746, 323, x, z],
    ],
    iron,
    112,
  );
  const red = lit(s, "desk underlight", "#c1391e");
  red.backFaceCulling = false;
  trim.mesh(parent, "red trim", red);
  const a = cast(486, 520, 17),
    b = cast(803, 608, 17),
    c = cast(1005, 805, -95),
    d = cast(696, 804, -95);
  const p = [a, b, c, d];
  for (let j = 0; j < 4; j++) {
    const start = p[j],
      end = p[(j + 1) % 4];
    desk.rod(start, end, 5, slate, 5, 12);
    desk.rod(start.add(V(0, 0, -3)), end.add(V(0, 0, -3)), 1.4, silver);
  }
  const axle = cast(625, 729, 30);
  desk.rod(axle, axle.add(V(-25, -68, 0)), 22, iron);
  desk.rod(axle.add(V(-12, 0, -70)), axle.add(V(-26, -62, -74)), 12, slate);
  desk.rod(axle.add(V(0, 0, -70)), d, 14, iron);
  desk.rod(axle, axle.add(V(0, 0, -94)), 29, ink, 29, 20);
  desk.rod(axle.add(V(0, 0, -94)), axle.add(V(0, 0, -100)), 22, slate, 22, 24);
  desk.rod(d, c, 14, ink);
  desk.mesh(parent, "machined workbench", metal);
  const glass = lit(s, "touchscreen", "#000000");
  glass.emissiveTexture = display(s);
  glass.backFaceCulling = false;
  surface(
    parent,
    "invoice terminal",
    p.flatMap((v) => v.asArray()),
    [0, 1, 2, 0, 2, 3],
    glass,
    [0, 1, 1, 1, 1, 0, 0, 0],
  );
  const contact = touchPoint.add(V(0, 0, -7));
  const dot = flare(
    parent,
    tex,
    contact.x,
    contact.y,
    contact.z,
    148,
    61,
    "#ff9a47",
    1,
    false,
  );
  const wash = flare(
    parent,
    tex,
    contact.x,
    contact.y,
    contact.z,
    225,
    165,
    "#ff5621",
    0.68,
    false,
  );
  const paperMat = lit(s, "draft", "#000000");
  paperMat.emissiveTexture = paper(s);
  paperMat.backFaceCulling = false;
  const draft = hinge(parent, "draft lift", cast(707, 454, -43));
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= 24; j++) {
    for (let i = 0; i <= 16; i++) {
      const u = i / 16,
        v = j / 24;
      const x = 559 + u * 205 + 87 * v + 13 * Math.cos(v * 4);
      const y = 298 + v * 252 + u * 43 + 10 * Math.sin(u * 2.7);
      const pt = cast(x, y, -17 - 54 * u + 14 * Math.cos(v * 5));
      pos.push(pt.x, pt.y, pt.z);
      uv.push(u, 1 - v);
      const k = j * 17 + i;
      if (i && j) idx.push(k - 18, k - 17, k, k - 18, k, k - 1);
    }
  }
  surface(draft.body, "invoice • pending review", pos, idx, paperMat, uv);
  const edge = cast(791, 446, -78);
  const anchor = place(
    group(s, "paper edge", 0, 0, 0),
    draft.body,
    edge.x,
    edge.y,
    edge.z,
  );
  flare(draft.body, tex, 96, 9, 0, 541, 503, "#ffac66", 0.23, false);
  const origin = draft.pivot.position.clone();
  return (t: number, press: number, reveal: number, beat: number) => {
    dot.alpha = press * (1.44 + 0.23 * Math.cos(3 * t));
    wash.alpha = press * (0.72 + beat * 0.21);
    draft.pivot.setEnabled(reveal > 0.001);
    draft.pivot.scaling.setAll(0.08 + 0.92 * reveal);
    draft.pivot.position
      .copyFrom(origin)
      .addInPlaceFromFloats(
        (1 - reveal) * 56,
        8 * Math.sin(t * 1.8) - 258 * (1 - reveal),
        -46 * (1 - reveal),
      );
    draft.pivot.rotation.set(
      0.13 * (1 - reveal) + 0.048 * Math.sin(0.94 * t),
      0.094 * Math.cos(1.33 * t),
      -0.12 * (1 - reveal) + 0.029 * Math.sin(t),
    );
    anchor.computeWorldMatrix(true);
    return anchor.getAbsolutePosition();
  };
}
