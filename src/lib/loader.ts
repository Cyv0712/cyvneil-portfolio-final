import { gsap } from "./scroll";
import { tier } from "./tier";

/** The loader. index.html paints it, so it shows before any script has arrived. */
const el = document.getElementById("loader");
const ring = el?.querySelector("svg") ?? null;
const arc = el?.querySelector<SVGCircleElement>("[data-arc]");
const count = el?.querySelector<HTMLElement>("[data-count]") ?? null;
const glow = el?.querySelector(".glow") ?? null;
const dust = el?.querySelector(".dust") ?? null;
const hoops = [...(el?.querySelectorAll<HTMLElement>(".hoop > div") ?? [])];
/** The flat lines themselves, which are cheap to fade. Their tilted parents aren't. */
const lines = el?.querySelectorAll(".hoop i") ?? [];
/** A hoop's resting tilt or size, which index.html sets. */
const resting = (name: string) => (_: number, hoop: HTMLElement) =>
  parseFloat(getComputedStyle(hoop).getPropertyValue(name));

// The inline CSS already hides it for reduced motion; this also covers a missing WebGL2.
if (tier === "static") el?.remove();

const shown = { value: 0 };
let goal = 0;
let next: (() => void) | null = null;

const paint = () => {
  // A sliver of the arc always shows, so the ring visibly turns from the start.
  arc?.setAttribute("stroke-dasharray", `${Math.max(6, shown.value)} 100`);
  if (count) count.textContent = `${Math.round(shown.value)}`;
};

/** Moves the number towards the goal at a pace that can be followed, or faster if the visit is already a slow one. */
const climb = (_time: number, delta: number) => {
  const pace = performance.now() < 3000 ? 60 : 200;
  // Building the particles freezes the page. The number then carries on from where it was instead of jumping ahead.
  shown.value = Math.min(goal, shown.value + (pace * Math.min(delta, 50)) / 1000);
  paint();
  if (shown.value < goal) return;
  gsap.ticker.remove(climb);
  next?.();
  next = null;
};

/** Something real has finished loading. Only ever moves forward. */
export function loadedTo(percent: number) {
  if (percent <= goal) return;
  goal = percent;
  gsap.ticker.add(climb);
}

/** Calls back once the number has caught up with what has loaded. Null cancels it. */
export function whenCounted(callback: (() => void) | null) {
  next = callback;
  if (callback) gsap.ticker.add(climb);
}

/** Locks the hoops into one ring, then fades it out over the particles that have taken its place. */
export function closeRing() {
  return gsap
    .timeline({ onStart: () => gsap.ticker.remove(climb) })
    .to(shown, { value: 100, duration: 0.5, ease: "power1.inOut", onUpdate: paint })
    .fromTo(
      hoops,
      { rotationX: resting("--tilt"), scale: resting("--size") },
      // Without force3D they turn 2D on landing, and redrawing them freezes a first visit for a moment.
      { rotationX: 0, scale: 1, duration: 0.5, ease: "power2.inOut", force3D: true },
      0,
    )
    .to(dust, { opacity: 0, duration: 0.35 }, 0.15)
    .to([ring, ...lines], { opacity: 0, duration: 0.2 }, 0.6)
    .to(glow, { opacity: 0, duration: 0.5 }, 0.7)
    .to(count, { opacity: 0, scale: 0.5, duration: 0.3, ease: "power2.in" }, 0.65);
}

/** Clears the loader away when the particles aren't coming, or aren't coming soon enough. */
export function dismissLoader() {
  gsap.to(el, { opacity: 0, duration: 0.3, onComplete: removeLoader });
}

export function removeLoader() {
  gsap.ticker.remove(climb);
  el?.remove();
}
