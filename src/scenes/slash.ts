import { finish, impact, windup } from "../geometry/kata";

// Scroll raises the sword. Once the visitor passes the mark the strike is
// released and a clock carries it through, even on a stationary page.
export type Slash = {
  // Position in the choreography and the real time since the edge landed.
  pose: number;
  since: number;
  // Scrolling back plays the move in reverse without flash or sparks.
  silent: boolean;
  // The pose some milliseconds ago. The trail and the cloak follow it.
  past: (age: number) => number;
};

const memory = 840;
export const length = finish;

const ramp = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

export function createSlash() {
  let stage: "guard" | "cut" | "rewind" = "guard";
  let clock = -windup;
  let last: number | undefined;
  let trail: [number, number][] = [];
  return (progress: number, nowMs: number): Slash => {
    const dt =
      last === undefined ? 0 : Math.min(100, Math.max(0, nowMs - last));
    last = nowMs;
    const charge = -windup * (1 - ramp(0.15, 0.187, progress));
    if (progress >= 0.303) {
      // Arriving from a later chapter finds the cube already in pieces.
      stage = "cut";
      clock = length;
      trail = [];
    } else if (progress < 0.093) {
      stage = "guard";
      clock = -windup;
      trail = [];
    } else {
      // Leave room for small scroll reversals without striking a second time.
      if (stage === "cut" && progress < 0.16) stage = "rewind";
      if (stage === "rewind") {
        clock -= dt * 3.2;
        if (clock <= charge) stage = "guard";
      }
      if (stage === "guard") {
        const step = dt * 2.4;
        clock += Math.min(step, Math.max(-step, charge - clock));
        if (progress >= 0.19) stage = "cut";
      } else if (stage === "cut") {
        // A quick flick through the page still earns the whole move, faster.
        const pace = clock < 0 ? 2.4 : progress >= 0.239 ? 2.4 : 1;
        clock = Math.min(length, clock + dt * pace);
      }
    }
    const pose = clock;
    trail.unshift([nowMs, pose]);
    while (trail.length > 2 && nowMs - trail[trail.length - 2][0] > memory)
      trail.pop();
    const past = (age: number) => {
      const when = nowMs - age;
      for (let i = 1; i < trail.length; i++) {
        const [t, p] = trail[i],
          [next, q] = trail[i - 1];
        if (t <= when)
          return next === t ? q : p + ((q - p) * (when - t)) / (next - t);
      }
      return trail[trail.length - 1][1];
    };
    return { pose, since: clock - impact, silent: stage === "rewind", past };
  };
}
