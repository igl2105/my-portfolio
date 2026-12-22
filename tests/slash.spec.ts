import { expect, test } from "@playwright/test";
import { NullEngine } from "@babylonjs/core/Engines/nullEngine";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Scene } from "@babylonjs/core/scene";
import type { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { createSlash, length } from "../src/scenes/slash";
import {
  blade,
  body,
  cube,
  finish,
  impact,
  seam,
  slope,
  split,
  waist,
  windup,
} from "../src/geometry/kata";
import { anchors, bones, warrior } from "../src/geometry/ronin";
import { steel } from "../src/geometry/slashArc";

test("scroll winds him up, then the strike finishes without scrolling", () => {
  for (const fps of [24, 60, 120]) {
    const slash = createSlash(),
      frame = 1000 / fps;
    let now = 5000;
    const run = (p: number, ms: number) => {
      let last = slash(p, now);
      for (let t = 0; t < ms; t += frame) last = slash(p, (now += frame));
      return last;
    };
    expect(run(0.12, 200).pose).toBe(-windup);
    const raised = run(0.168, 900).pose;
    expect(raised).toBeGreaterThan(-windup);
    expect(raised).toBeLessThan(0);
    // He waits on the coil for as long as the page rests short of the mark.
    expect(run(0.188, 3000).pose).toBeCloseTo(0, 6);
    expect(run(0.188, 3000).since).toBeLessThan(0);
    let previous = 0,
      landed = 0;
    const start = now;
    while (now - start < length + 200) {
      const { pose, since, silent } = slash(0.19, (now += frame));
      expect(pose).toBeGreaterThanOrEqual(previous);
      expect(silent).toBe(false);
      if (!landed && since >= 0) landed = now - start;
      previous = pose;
    }
    expect(landed).toBeGreaterThanOrEqual(impact - 1);
    expect(landed).toBeLessThan(impact + frame * 2);
    expect(previous).toBe(finish);
  }
});

test("the strike resists jitter, rewinds silently and rearms", () => {
  const slash = createSlash();
  let now = 0;
  const run = (p: number, ms: number) => {
    let last = slash(p, now);
    for (let t = 0; t < ms; t += 16) last = slash(p, (now += 16));
    return last;
  };
  run(0.188, 900);
  run(0.211, impact + 300);
  // Small reversals neither stop nor repeat the cut.
  expect(run(0.17, 200).silent).toBe(false);
  expect(run(0.211, 4000).pose).toBe(finish);
  const back = run(0.15, 240);
  expect(back.silent).toBe(true);
  expect(back.pose).toBeLessThan(finish);
  expect(back.pose).toBeGreaterThan(split);
  const rest = run(0.15, 1600);
  expect(rest.silent).toBe(false);
  expect(rest.pose).toBe(-windup);
  expect(run(0.211, 6000).pose).toBe(finish);
  // A fast scroll still shows the whole move. Later chapters arrive after it.
  run(0.12, 2500);
  const hurried = run(0.245, 500).pose;
  expect(hurried).toBeGreaterThan(0);
  expect(run(0.245, 1500).pose).toBe(finish);
  expect(createSlash()(0.35, 10).pose).toBe(finish);
});

test("the sword travels along the seam and clears the whole cube", () => {
  const normal = new Vector3(-slope, 1, 0).normalize();
  const limit = Math.sin((2 * Math.PI) / 180);
  let behind = false,
    ahead = false,
    through = 0,
    cutting = 0;
  for (let ms = impact - 40; ms <= impact + 40; ms++) {
    const { at, aim, edge } = blade(ms);
    const points = Array.from({ length: 40 }, (_, i) =>
      at.add(aim.scale(steel.from + (steel.long * i) / 39)),
    );
    const tip = points[39];
    // It arrives from the front and leaves through the far side.
    ahead ||= tip.z < cube.z - cube.d;
    behind ||= ahead && tip.z > cube.z;
    if (
      !points.some(
        ({ x, y, z }) =>
          Math.abs(x - cube.x) < cube.r &&
          Math.abs(y - cube.y) < cube.r &&
          Math.abs(z - cube.z) < cube.d,
      )
    )
      continue;
    // While steel is inside the block it must follow the painted seam.
    cutting++;
    if (tip.x < cube.x - cube.r) through++;
    for (const point of points)
      expect(Math.abs(point.y - seam(point.x))).toBeLessThan(0.08);
    expect(Math.abs(Vector3.Dot(aim, normal))).toBeLessThan(limit);
    expect(Math.abs(Vector3.Dot(edge, normal))).toBeLessThan(limit);
  }
  expect(behind && ahead).toBe(true);
  expect(cutting).toBeGreaterThan(10);
  expect(through).toBeGreaterThan(10);
});

test("feet stay planted, joints stay attached and no pose jumps", () => {
  let before = body(-windup),
    tip = blade(-windup);
  let widest = 0,
    longest = 0,
    unsupported = 0;
  for (let ms = -windup; ms <= finish; ms += 4) {
    const now = body(ms),
      sword = blade(ms);
    const { hips: h, chest: c } = now;
    const hipFrame = Matrix.Compose(
      Vector3.One(),
      new Vector3(h[4], h[3], h[5]).toQuaternion(),
      new Vector3(h[0], h[1], h[2]),
    );
    const pivot = new Vector3(0, waist, 0);
    const chestFrame = Matrix.Compose(
      Vector3.One(),
      new Vector3(c[1], c[0], c[2]).toQuaternion(),
      Vector3.Zero(),
    );
    chestFrame.setTranslation(
      Vector3.TransformCoordinates(pivot, hipFrame).subtract(
        Vector3.TransformCoordinates(pivot, chestFrame),
      ),
    );
    now.feet.forEach(([x, z, , rise], i) => {
      expect(rise).toBeGreaterThanOrEqual(0);
      const sign = i ? 1 : -1;
      const hip = Vector3.TransformCoordinates(anchors.hip(sign), hipFrame);
      const ankle = new Vector3(x, rise + anchors.ankle, z);
      longest = Math.max(longest, Vector3.Distance(hip, ankle));
      if (i && now.release > 0) return;
      const shoulder = Vector3.TransformCoordinates(
          anchors.shoulder(sign),
          chestFrame,
        ),
        fist = sword.at.subtract(sword.aim.scale(anchors.fist(sign).x));
      widest = Math.max(widest, Vector3.Distance(shoulder, fist));
    });
    unsupported = Math.max(
      unsupported,
      Math.min(...now.feet.map((foot) => foot[3])),
    );
    expect(Math.abs(h[0] - before.hips[0])).toBeLessThan(0.07);
    expect(Math.abs(h[1] - before.hips[1])).toBeLessThan(0.07);
    expect(Vector3.Dot(sword.aim, tip.aim)).toBeGreaterThan(0.97);
    before = now;
    tip = sword;
  }
  // One foot always carries him, and no limb has to grow past its bones.
  expect(unsupported).toBeLessThan(0.06);
  expect(longest).toBeLessThan(bones.leg * 2 + 0.12);
  expect(widest).toBeLessThan(bones.arm * 2 + 0.24 + 0.12);
});

test("the blade swings down his side, low through the cube and back overhead", () => {
  const tip = (ms: number) => {
    const { at, aim } = blade(ms);
    return at.add(aim.scale(steel.from + steel.long));
  };
  const high = tip(300),
    low = tip(impact - 90),
    hit = tip(impact),
    over = tip(960);
  expect(high.x).toBeGreaterThan(2);
  expect(high.y).toBeGreaterThan(5);
  expect(low.y).toBeLessThan(2.2);
  expect(hit.x).toBeLessThan(cube.x - cube.r);
  expect(over.y).toBeGreaterThan(5);
  // The edge leads the motion for as long as the blade is cutting.
  for (let ms = impact - 60; ms <= impact + 10; ms += 5) {
    const path = blade(ms + 2)
      .aim.subtract(blade(ms - 2).aim)
      .normalize();
    expect(Vector3.Dot(path, blade(ms).edge)).toBeGreaterThan(0.9);
  }
});

test("the strike is one swell of speed from the hips out to the blade", () => {
  const step = 5,
    clock = Array.from({ length: 200 }, (_, i) => i * step);
  const tip = (ms: number) => {
    const { at, aim } = blade(ms);
    return at.add(aim.scale(steel.from + steel.long));
  };
  const peaks = (speed: number[]) => {
    const top = Math.max(...speed),
      found: number[] = [];
    let low = 0,
      high = 0,
      when = 0;
    // A dip of a tenth of the top speed would show as a stutter.
    speed.forEach((v, i) => {
      if (v > high) [high, when] = [v, i];
      if (v < high - top * 0.1) {
        if (high > low + top * 0.1) found.push(clock[when]);
        [low, high] = [v, v];
      }
      if (v < low) [low, high] = [v, v];
    });
    return found;
  };
  const sword = peaks(
    clock.map((ms) => Vector3.Distance(tip(ms + step), tip(ms))),
  );
  const hips = peaks(
    clock.map((ms) => Math.abs(body(ms + step).hips[3] - body(ms).hips[3])),
  );
  const chest = peaks(
    clock.map((ms) => Math.abs(body(ms + step).chest[0] - body(ms).chest[0])),
  );
  for (const joint of [hips, chest, sword]) expect(joint).toHaveLength(1);
  expect(hips[0]).toBeLessThan(chest[0]);
  expect(chest[0]).toBeLessThan(sword[0]);
  // The blade is at its fastest as it reaches the cube.
  expect(Math.abs(sword[0] - impact)).toBeLessThan(60);
});

test("both hands stay on the hilt and the wrists stay straight and smooth", () => {
  const engine = new NullEngine(),
    scene = new Scene(engine);
  const root = new TransformNode("stage", scene);
  const pose = warrior(
    root,
    new StandardMaterial("metal", scene),
    null as unknown as Texture,
    true,
  );
  const named = (name: string) =>
    root.getChildMeshes().filter((mesh) => mesh.name === name);
  const hands = named("gauntlet"),
    forearms = named("vambrace");
  expect(hands).toHaveLength(2);
  let before: number[][] | undefined;
  for (let ms = -windup; ms <= finish; ms += 4) {
    pose(1, {
      pose: ms,
      since: ms - impact,
      silent: false,
      past: (age) => Math.max(-windup, ms - age),
    });
    const { at, aim } = blade(ms),
      { release } = body(ms);
    const turns = hands.map((hand, i) => {
      if (i === 0 || release === 0) {
        const offset = hand.position.subtract(at),
          along = Vector3.Dot(offset, aim);
        const place = anchors.fist(i ? 1 : -1).x;
        expect(Math.abs(along + place)).toBeLessThan(0.03);
        // A real wrist bends about sixty degrees. A comfortable one far less.
        const forearm = Vector3.Down().applyRotationQuaternion(
            forearms[i].rotationQuaternion!,
          ),
          heel = new Vector3(0, 0, 1).applyRotationQuaternion(
            hand.rotationQuaternion!,
          );
        expect(Vector3.Dot(forearm, heel)).toBeGreaterThan(
          Math.cos((32 * Math.PI) / 180),
        );
        expect(offset.subtract(aim.scale(along)).length()).toBeLessThan(0.04);
      }
      expect(forearms[i].scaling.y).toBeLessThan(bones.arm + 0.06);
      return hand.rotationQuaternion!.asArray();
    });
    before?.forEach((last, i) => {
      const dot = Math.abs(
        last.reduce((sum, v, k) => sum + v * turns[i][k], 0),
      );
      const degrees = (2 * Math.acos(Math.min(1, dot)) * 180) / Math.PI;
      expect(degrees).toBeLessThan(9);
    });
    before = turns;
  }
  scene.dispose();
  engine.dispose();
});
