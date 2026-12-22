import {
  V,
  Vector3,
  clamp,
  flare,
  group,
  mix,
  smooth,
  type Frame,
  type Mesh,
  type Scene,
  type Texture,
} from "../engine/tools";
import { track } from "../engine/camera";
import { bird } from "../geometry/bird";
import { cloudScraps, flightLine } from "../geometry/wake";
import { flight, position, station } from "./flight";

const dawn = 1.196;
// Direction of the sun in the horizon photograph.
const sunward = V(0.3, -0.172, 1).normalize();

export function eagle(s: Scene, tex: Texture, low: boolean, horizon: Mesh) {
  const aquila = bird(s, low),
    { root, neck } = aquila;
  const thread = flightLine(s, low),
    scraps = cloudScraps(s, low);
  const spark = group(s, "ember", 0, 0, 0),
    ember = flare(spark, tex, 0, 0, 0, 0.8, 0.8, "#ff2511", 0.6);
  const haze = group(s, "sunrise haze", 0, 0, 0);
  const bloom = flare(haze, tex, 0, 0, 0, 30, 19, "#ee3512", 0.2),
    streak = flare(haze, tex, 0, 0, 0, 46, 0.55, "#ff8b61", 0.3);
  for (const m of haze.getChildMeshes()) m.applyFog = false;
  const tail = V(),
    ray = V();
  let takeoff = 0;
  return ({ p, t, portrait: q, beat }: Frame) => {
    const show = p >= dawn;
    if (root.isEnabled() !== show) {
      if (show) takeoff = t;
      const host = s.getEngine().getRenderingCanvas()?.parentElement;
      if (host) host.dataset.flight = show ? "airborne" : "waiting";
    }
    root.setEnabled(show);
    haze.setEnabled(show);
    spark.setEnabled(show);
    thread.show(show);
    const lift = smooth(1.15, 1.247, p);
    scraps.mesh.setEnabled(lift > 0.02);
    horizon.rotation.z = 0;
    if (lift <= 0.02) return;
    const eye = s.activeCamera!.position;
    scraps.drift(eye, t, sunward, lift);
    if (!show) return;

    // The whole flight plays out even when navigation jumps to the last frame.
    const age = t - takeoff,
      air = flight(age);
    // Scrolling back lets it peel off ahead of the camera.
    const away = smooth(1.245, dawn, p) * smooth(2, 5, age);
    const rail = [track(p, 1), track(p, 2), track(p, 3)],
      fit = [mix(1, 0.34, q), mix(1, 0.66, q), mix(1, 0.8, q)],
      leave = [11, 7, 5];
    // A tall screen keeps the same station, draws the turns in around it and
    // lets the bird come up from below, where there is room.
    const place = (at: number, k: number) =>
      rail[k] +
      station[k] +
      (position(at, k) - station[k]) * fit[k] -
      (k === 1 ? 4.2 * q * (1 - smooth(0, 1.7, at)) : 0);
    root.position.set(
      place(age, 0) + leave[0] * away + 0.35 * q,
      place(age, 1) + leave[1] * away + air.heave + 0.2 * q,
      place(age, 2) + leave[2] * away,
    );
    const size = mix(1, 0.66, q);
    root.scaling.setAll(size);
    root.rotation.set(
      -air.climb - 0.3 * away,
      air.heading + 0.5 * away,
      -air.bank - 0.6 * away,
    );
    // The head stays level and looks into the turn.
    neck.rotation.set(
      0.55 * air.climb,
      clamp(0.5 + 0.3 * air.roll + 0.35 * air.bank) - 0.5,
      0.6 * air.bank,
    );
    aquila.pose(air.left, air.right, air.tail, t);

    ray.copyFrom(root.position).subtractInPlace(eye).normalize();
    // It crosses the disc on the way through its dive.
    const eclipse = Math.exp(
      -((Math.acos(clamp(Vector3.Dot(ray, sunward))) / 0.1) ** 2),
    );
    aquila.light(
      eye,
      sunward,
      mix(0.35, 1.05, lift) + 0.5 * eclipse,
      mix(0.55, 0.95, lift),
      0.9 + 0.6 * beat,
      0.34,
    );
    haze.position.copyFrom(sunward).scaleInPlace(40).addInPlace(eye);
    bloom.alpha = lift * (0.16 - 0.08 * eclipse);
    streak.alpha = lift * (0.3 - 0.22 * eclipse);

    // The line runs from the tail along the path just flown, then swings down
    // to pass under the viewer, who has been following it all along. On a tall
    // screen it passes on the right instead, clear of the text.
    root.computeWorldMatrix(true);
    Vector3.TransformCoordinatesFromFloatsToRef(
      0,
      -0.04,
      -1.5,
      root.getWorldMatrix(),
      tail,
    );
    spark.position.copyFrom(tail);
    tail.subtractInPlace(eye);
    const { line, count } = thread,
      ends = [mix(-0.75, 1.1, q), mix(-1.35, -1.2, q)],
      from = [tail.x, tail.y],
      rest = [eye.x, eye.y];
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1),
        lag = 2.1 * f,
        pull = 1 - (1 - f) ** 1.7,
        at = i * 4;
      for (const k of [0, 1]) {
        // Start at the tail and ease onto the flown path behind it.
        const flown = place(age - 0.2 - lag, k) - rest[k],
          free = flown + (from[k] - place(age - 0.2, k) + rest[k]) * (1 - f);
        const wave =
          mix(0.3, 0.16, q) *
          f *
          Math.sin(Math.PI * f) *
          Math.sin(5 * f - t + k);
        line[at + k] = mix(free, ends[k], pull) + wave;
      }
      line[at + 2] = mix(tail.z, -1.5, f);
      line[at + 3] =
        smooth(0, 0.06, f) * mix(0.35, 1, smooth(1, 8, line[at + 2]));
    }
    thread.draw(eye, smooth(0, 0.8, age) * (0.8 + 0.3 * beat));
    ember.alpha = 0.45 + 0.3 * beat;

    // Bank the horizon a little, as if the viewer were following.
    horizon.rotation.z = 0.05 * air.bank * lift;
    horizon.position.x -= 5 * air.heading * lift;
    horizon.position.y -= 2.4 * (air.climb - 0.27) * lift;
    horizon.scaling.scaleInPlace(1.06);
  };
}
