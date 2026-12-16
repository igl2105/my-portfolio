import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function controller(update: (p: number, dt: number) => void) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({
    lerp: 0.095,
    smoothWheel: true,
    wheelMultiplier: 0.93,
    autoRaf: false,
    anchors: false,
    allowNestedScroll: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const trigger = ScrollTrigger.create({
    start: 0,
    end: "max",
    invalidateOnRefresh: true,
  });
  let hold = false;
  function tick(t: number, ms: number) {
    lenis.raf(t * 1000);
    if (!document.hidden && !hold)
      update(
        Math.min(1, Math.max(0, trigger.progress)),
        Math.min(0.067, ms / 1000),
      );
  }
  gsap.ticker.add(tick);
  return {
    go(p: number, instant = false) {
      lenis.scrollTo(p * lenis.limit, {
        duration: instant
          ? 0
          : Math.min(2.4, 0.84 + Math.abs(p - trigger.progress) * 2.4),
        immediate: instant,
        force: true,
        easing: (u: number) => u * u * (3 - 2 * u),
      });
    },
    lock(state: boolean) {
      hold = state;
      if (state) lenis.stop();
      else lenis.start();
    },
    dispose() {
      gsap.ticker.remove(tick);
      trigger.kill();
      lenis.destroy();
    },
  };
}
