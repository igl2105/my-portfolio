import {
  V,
  Vector3,
  Texture,
  place,
  group,
  lit,
  surface,
  flare,
  type TransformNode,
  type Material,
  type Scene,
} from "../engine/tools";
import { Forge, ink, iron, slate, brass, silver } from "./forge";

// Calibrated to the 1672 x 941 operator artwork at the project stop.
// Each ring is specified by its image-space silhouette and its depth in the rig.
// The UVs stay attached to the castings as the camera and joints turn.
export const focal = 1250;
export const touchPoint = cast(784, 687, -54);
export function cast(x: number, y: number, z: number) {
  const k = 1 + z / focal;
  return V((x - 604) * k, (470 - y) * k, z);
}
type Section = [number, number, number, number, number];
function casting(
  parent: TransformNode,
  material: Material,
  name: string,
  profile: Section[],
  alongX = false,
) {
  const vertices: number[] = [],
    indices: number[] = [],
    uv: number[] = [];
  const n = 36;
  const rear: number[] = [];
  for (const [axis, lo, hi, center, r] of profile) {
    for (let i = 0; i <= n; i++) {
      const theta = (2 * Math.PI * i) / n;
      const across = (hi + lo) / 2 + ((hi - lo) * Math.cos(theta)) / 2;
      const x = alongX ? axis : across,
        y = alongX ? across : axis;
      const pos = cast(x, y, center - r * Math.sin(theta)),
        k = vertices.length / 3;
      vertices.push(pos.x, pos.y, pos.z);
      uv.push((x > 1670 ? 3340 - x : x) / 1672, 1 - Math.max(0.5, y) / 941);
      if (i > 0 && k > n)
        (i <= n / 2 ? indices : rear).push(
          k - n - 2,
          k - n - 1,
          k,
          k - n - 2,
          k,
          k - 1,
        );
    }
  }
  const part = surface(parent, name, vertices, indices, material, uv);
  part.applyFog = false;
  const back =
    parent.getScene().getMaterialByName("operator backing") ??
    lit(parent.getScene(), "operator backing", "#17151a");
  back.backFaceCulling = false;
  surface(parent, name + " back", vertices, rear, back).applyFog = false;
  return part;
}

// Mesh coordinates stay in the same reference frame, but each moving assembly
// has a local joint. The negative child offset places the origin on its axle.
export function hinge(parent: TransformNode, label: string, point: Vector3) {
  const s = parent.getScene();
  const pivot = place(
    group(s, label, 0, 0, 0),
    parent,
    point.x,
    point.y,
    point.z,
  );
  const body = place(
    group(s, label + " assembly", 0, 0, 0),
    pivot,
    -point.x,
    -point.y,
    -point.z,
  );
  return { pivot, body };
}
function headset(
  root: TransformNode,
  skin: Material,
  steel: Material,
  red: Material,
  tex: Texture,
) {
  const { body, pivot } = hinge(root, "neck gimbal", cast(1352, 336, 35));
  casting(body, skin, "ceramic helmet", [
    [-9, 1317, 1318, 42, 1],
    [-7, 1287, 1346, 42, 17],
    [0, 1260, 1376, 42, 37],
    [9, 1241, 1385, 42, 63],
    [24, 1209, 1419, 40, 105],
    [45, 1179, 1447, 40, 127],
    [68, 1154, 1460, 39, 153],
    [98, 1129, 1477, 34, 169],
    [127, 1110, 1485, 32, 178],
    [162, 1097, 1487, 31, 186],
    [204, 1086, 1486, 30, 189],
    [236, 1088, 1460, 26, 186],
    [273, 1096, 1447, 26, 176],
    [298, 1108, 1420, 24, 161],
    [321, 1124, 1404, 19, 147],
    [328, 1135, 1399, 18, 141],
    [375, 1158, 1350, 11, 108],
    [384, 1175, 1341, 8, 94],
    [408, 1198, 1308, 4, 73],
    [431, 1222, 1285, 0, 46],
    [454, 1236, 1260, 0, 19],
    [457, 1248, 1249, 0, 1],
  ]);
  // Independent raised ear cup with concentric machined rings.
  casting(
    body,
    skin,
    "acoustic driver",
    Array.from({ length: 33 }, (_, i): Section => {
      const a = (Math.PI * i) / 32;
      return [
        197 - 84 * Math.cos(a),
        1372 - 84 * Math.sin(a),
        1372 + 84 * Math.sin(a),
        -140,
        58 * Math.sin(a),
      ];
    }),
  );
  const bracket = new Forge(),
    lights = new Forge();
  const boom = [
    cast(1355, 271, -185),
    cast(1337, 295, -186),
    cast(1286, 341, -184),
    cast(1243, 379, -172),
    cast(1190, 420, -161),
  ];
  for (let i = 1; i < boom.length; i++) {
    bracket.rod(
      boom[i - 1],
      boom[i],
      i === 1 ? 7 : 3.5,
      i === 1 ? iron : slate,
    );
  }
  bracket.rod(boom[4], cast(1161, 440, -160), 8, iron, 11, 20);
  lights.rod(cast(1163, 441, -172), cast(1182, 430, -173), 1.55);
  lights.rod(cast(1150, 301, -151), cast(1167, 279, -153), 1.7);
  bracket.mesh(body, "boom microphone", steel);
  lights.mesh(body, "operator light", red);
  const eye = cast(1159, 289, -156),
    mic = cast(1161, 440, -174);
  flare(body, tex, eye.x, eye.y, eye.z, 96, 75, "#ff2414", 0.86, false);
  flare(body, tex, mic.x, mic.y, mic.z, 90, 65, "#ff3215", 0.71, false);
  return { pivot, body, mic };
}

function chassis(root: TransformNode, skin: Material, steel: Material) {
  casting(root, skin, "woven collar and shoulder", [
    [246, 1651, 1667, 149, 7],
    [267, 1571, 1716, 146, 32],
    [300, 1517, 1752, 145, 66],
    [341, 1464, 1788, 142, 101],
    [390, 1444, 1815, 135, 137],
    [433, 1408, 1825, 128, 158],
    [499, 1366, 1831, 110, 180],
    [550, 1317, 1824, 105, 202],
    [607, 1312, 1813, 100, 217],
    [707, 1318, 1785, 92, 218],
    [756, 1366, 1756, 86, 210],
    [847, 1457, 1714, 78, 148],
    [874, 1528, 1671, 79, 94],
  ]);
  casting(root, skin, "upper arm", [
    [343, 1599, 1668, 13, 27],
    [361, 1548, 1711, 12, 77],
    [409, 1497, 1751, 10, 123],
    [459, 1465, 1770, 5, 137],
    [500, 1450, 1778, -4, 151],
    [552, 1451, 1765, -17, 157],
    [590, 1462, 1753, -28, 150],
    [661, 1471, 1711, -41, 147],
    [745, 1452, 1649, -52, 123],
    [815, 1422, 1598, -58, 91],
    [859, 1427, 1546, -60, 62],
    [867, 1462, 1509, -60, 28],
  ]);
  casting(root, skin, "protected spinal loom", [
    [250, 1323, 1438, 95, 27],
    [307, 1315, 1465, 96, 58],
    [368, 1334, 1449, 97, 63],
    [395, 1367, 1442, 96, 51],
    [440, 1397, 1443, 95, 29],
    [457, 1403, 1452, 95, 23],
  ]);
  const cables = new Forge();
  for (let i = 0; i < 9; i++) {
    const x = 1342 + 14 * i,
      z = 141 - 10 * i;
    const a = cast(x, 280 - i * 8, z),
      b = cast(x + 32, 373 - i * 7, z + 6),
      c = cast(1420 + i * 13, 479 - i * 15, z + 23);
    const radius = i % 3 === 0 ? 11 : 7;
    cables.rod(a, b, radius, ink);
    cables.rod(b, c, radius, iron);
    for (let j = 0; j < 10; j++) {
      const f = j / 10;
      cables.rod(
        Vector3.Lerp(a, b, f),
        Vector3.Lerp(a, b, f + 0.031),
        radius + 1.1,
        i === 4 ? brass : slate,
      );
    }
  }
  cables.mesh(root, "neck conduits", steel);
}

function knuckle(f: Forge, p: Vector3, r: number) {
  const offset = (d: number) => p.add(V(0, 0, d * r));
  f.rod(offset(0.86), offset(-0.84), r, ink, r, 16);
  f.rod(offset(-0.84), offset(-0.94), r * 0.8, slate, undefined, 16);
  f.rod(offset(-0.94), offset(-0.98), r * 0.62, iron, undefined, 16);
  f.rod(offset(-0.98), offset(-1.005), r * 0.31, brass, undefined, 6);
  f.rod(offset(-1.005), offset(-1.015), r * 0.18, ink, undefined, 6);
}
function segment(f: Forge, a: Vector3, b: Vector3, r: number) {
  const side = Vector3.Cross(b.subtract(a).normalize(), V(0, 0, 1)).normalize();
  const p = Vector3.Lerp(a, b, 0.15),
    q = Vector3.Lerp(a, b, 0.85);
  f.rod(a, b, r * 0.58, ink);
  for (const sign of [-1, 1]) {
    const rail = side.scale(r * 0.63 * sign);
    f.rod(p.add(rail), q.add(rail), r * 0.19, sign === 1 ? silver : iron);
  }
  f.rod(p, q, r * 0.85, slate, r * 0.7, 7);
  f.rod(p.add(V(0, 0, -r * 0.67)), q.add(V(0, 0, -r * 0.59)), r * 0.22, iron);
  knuckle(f, a, r);
}

function arm(root: TransformNode, skin: Material, steel: Material) {
  const elbow = hinge(root, "elbow", cast(1490, 812, -110));
  casting(
    elbow.body,
    skin,
    "forearm casting",
    [
      [1110, 695, 722, -106, 18],
      [1147, 675, 751, -108, 35],
      [1168, 656, 769, -108, 52],
      [1204, 660, 793, -109, 58],
      [1261, 675, 830, -110, 70],
      [1308, 689, 845, -111, 75],
      [1370, 711, 852, -111, 81],
      [1434, 736, 855, -111, 83],
      [1490, 770, 858, -111, 69],
      [1541, 820, 853, -111, 34],
      [1554, 842, 849, -111, 4],
    ],
    true,
  );
  const hand = hinge(elbow.body, "wrist", cast(1124, 706, -108));
  casting(
    hand.body,
    skin,
    "carpal armour",
    [
      [945, 632, 682, -87, 21],
      [973, 601, 692, -90, 42],
      [1000, 612, 708, -91, 46],
      [1050, 630, 733, -97, 46],
      [1080, 639, 736, -100, 42],
      [1112, 654, 728, -104, 34],
      [1156, 671, 749, -108, 35],
    ],
    true,
  );
  const fingers = new Forge();
  knuckle(fingers, cast(1124, 706, -110), 26);
  // Opposed thumb, partially hidden behind the index.
  const thumb = [
    cast(1031, 674, -33),
    cast(968, 691, -30),
    cast(918, 674, -32),
  ];
  segment(fingers, thumb[0], thumb[1], 20);
  segment(fingers, thumb[1], thumb[2], 16);
  for (let i = 0; i < 3; i++) {
    const z = -97 - 22 * i;
    const a = cast(955 + i * 17, 631 + i * 20, z),
      b = cast(875 + i * 23, 660 + i * 15, z - 5),
      c = cast(866 + i * 25, 717 + i * 8, z - 3),
      d = cast(887 + i * 27, 753 + i * 9, z + 6);
    segment(fingers, a, b, 20 - i);
    segment(fingers, b, c, 17 - i);
    segment(fingers, c, d, 15 - i);
    fingers.rod(d, d.add(V(4, -6, 5)), 10, iron, 5);
  }
  fingers.mesh(hand.body, "curled digits and wrist", steel);
  const index = hinge(hand.body, "index", cast(957, 617, -70));
  const tip = touchPoint;
  const finger = new Forge();
  const a = cast(957, 617, -70),
    b = cast(873, 609, -72),
    c = cast(818, 646, -70);
  segment(finger, a, b, 16);
  segment(finger, b, c, 14);
  segment(finger, c, tip, 11);
  finger.rod(Vector3.Lerp(c, tip, 0.7), tip, 9, slate, 3, 10);
  finger.mesh(index.body, "touch digit", steel);
  return { elbow: elbow.pivot, hand: hand.pivot, index: index.pivot };
}

export function operatorModel(
  root: TransformNode,
  metal: Material,
  tex: Texture,
) {
  const s: Scene = root.getScene();
  const skin = lit(s, "operator enamel", "#000000");
  skin.emissiveTexture = new Texture("/images/operator.webp", s);
  skin.backFaceCulling = false;
  const red = lit(s, "headset indicators", "#ff5e34");
  chassis(root, skin, metal);
  const head = headset(root, skin, metal, red, tex);
  const limb = arm(root, skin, metal);
  const socket = place(
    group(s, "mic anchor", 0, 0, 0),
    head.body,
    head.mic.x,
    head.mic.y,
    head.mic.z,
  );
  return (time: number, touch: number, listen: number) => {
    const lifted = 1 - touch;
    limb.elbow.rotation.z = -0.112 * lifted;
    limb.hand.rotation.z = -0.105 * lifted;
    limb.index.rotation.z = -0.145 * lifted;
    head.pivot.rotation.z =
      0.027 * Math.sin(time * 1.22) + 0.108 * touch - 0.103 * listen;
    head.pivot.rotation.y = 0.042 * Math.sin(time * 0.83) - 0.12 * lifted;
    // Keep the speech trace attached to the end of the articulated boom.
    socket.computeWorldMatrix(true);
    return socket.getAbsolutePosition();
  };
}
