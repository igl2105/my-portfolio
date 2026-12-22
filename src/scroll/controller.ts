// Native scroll supplies a destination. Only the story eases towards it.
export function follow(current: number, target: number, dt: number) {
  const next = current + (target - current) * (1 - Math.exp(-2.6 * dt));
  return Math.abs(target - next) < 1e-6 ? target : next;
}

export function controller(
  update: (p: number, dt: number, speed: number) => void,
) {
  let held = true,
    position = 0,
    target = 0,
    speed = 0;
  let frame = 0,
    previous = 0,
    range = 1;
  const read = () => {
    target = Math.min(1, Math.max(0, window.scrollY / range));
  };
  const measure = () => {
    range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    read();
  };
  const tick = (now: number) => {
    frame = 0;
    if (held || document.hidden) return;
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    const next = follow(position, target, dt);
    // Ease the response to wheel detents without adding another position lag.
    const velocity = dt > 0 ? Math.abs(next - position) / dt : 0;
    speed += (velocity - speed) * (1 - Math.exp(-12 * dt));
    position = next;
    update(position, dt, speed);
    if (!held) frame = requestAnimationFrame(tick);
  };
  function resume() {
    cancelAnimationFrame(frame);
    previous = speed = 0;
    if (held || document.hidden) return;
    measure();
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", measure);
  document.addEventListener("visibilitychange", resume);
  return {
    go(p: number) {
      window.scrollTo({
        top: Math.max(0, Math.min(1, p)) * range,
        behavior: "smooth",
      });
    },
    lock(state: boolean) {
      held = state;
      resume();
    },
    dispose() {
      held = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", resume);
    },
  };
}
