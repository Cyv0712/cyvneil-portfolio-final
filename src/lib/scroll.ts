import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { tier } from "./tier";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// A phone's collapsing address bar shouldn't re-measure every trigger.
// Nor should the page finishing its downloads, which tends to land in the middle of the opening:
// remeasure() below sees to the ones that move anything.
ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "visibilitychange,resize" });

/** Written by GSAP, read by the particle scene every frame (no React renders). */
export const stage = {
  /** 0 = name, 1 = portrait */
  mix: 0,
  opacity: 1,
  /* The opening, in order. Each runs 0 to 1, apart from spin. */
  /** The particles fade in on top of the loading ring */
  arrive: 0,
  /** The ring opens into a galaxy */
  open: 0,
  /** How far it has turned, in radians */
  spin: 0,
  /** The galaxy falls into its own centre */
  fall: 0,
  /** Everything bursts out of that point and lands on the name */
  intro: 0,
  /** How busy each part of the hero's system is, 0 to 1, in the order SystemDiagram lists them */
  busy: [0, 0, 0, 0, 0],
  /** The message on each line out of the backend: how far out it is, and 1 going out, -1 coming in, 0 for none */
  lines: Array.from({ length: 4 }, () => ({ head: 0, way: 0, reply: 0 })),
  /** Sideways travel of the project reel, in px */
  reel: 0,
  /** Forward travel through the tech stack */
  warp: 0,
  /** Downloaded, and being put together */
  arrived: false,
  ready: false,
  onReady: new Set<() => void>(),
  /** The particles could not be loaded at all */
  onFail: new Set<() => void>(),
  /** The graphics card dropped the particles (true), or has them back (false) */
  onLost: new Set<(lost: boolean) => void>(),
};

export let openingOver: () => void;
/** Settles once the opening is over, so big downloads that nobody can see yet stay out of its way. */
export const opened = new Promise<void>((resolve) => (openingOver = resolve));

/** Where a nav link should land, for sections that aren't at their own offset (pinned ones). */
export const anchors = new Map<string, () => number>();

let lenis: Lenis | undefined;

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1 });
  else window.scrollTo(0, y);
}

/** Holds the page still while a dialog is open. */
export const pauseScrolling = () => lenis?.stop();
export const resumeScrolling = () => lenis?.start();

let measured = 0;
ScrollTrigger.addEventListener("refresh", () => (measured = document.body.offsetHeight));

/** Measures every trigger again if the page has changed height, as it does when a font arrives. */
export function remeasure() {
  if (document.body.offsetHeight !== measured) ScrollTrigger.refresh();
}

const LEFT_AT = "left-at";
window.addEventListener("pagehide", () => {
  try {
    sessionStorage.setItem(LEFT_AT, String(window.scrollY));
  } catch {
    // Storage can be switched off. A reload then starts at the top.
  }
});

/** Where a reload or the back button should land. The browser tries this itself, but before the page has its height. */
function leftAt() {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (!visit || visit.type === "navigate") return 0;
  try {
    return Number(sessionStorage.getItem(LEFT_AT));
  } catch {
    return 0;
  }
}

/** Smooth scrolling plus in-page links. Returns a cleanup. */
export function startScrolling() {
  // The sections are in place by now, pinned ones included.
  const back = leftAt();
  if (back && window.scrollY < 10) window.scrollTo(0, back);
  if (tier === "static") return () => {};

  const smooth = new Lenis();
  lenis = smooth;
  smooth.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => smooth.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  const settled = gsap.delayedCall(0.2, remeasure).pause();
  const height = new ResizeObserver(() => void settled.restart(true));
  height.observe(document.body);

  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element).closest?.('a[href^="#"]');
    const hash = link?.getAttribute("href");
    if (!hash || hash === "#") return;
    const target = anchors.get(hash)?.() ?? document.querySelector<HTMLElement>(hash);
    if (target === null) return;
    event.preventDefault();
    history.pushState(null, "", hash);
    smooth.scrollTo(target, { duration: 1.6 });
  };
  document.addEventListener("click", onClick);

  return () => {
    document.removeEventListener("click", onClick);
    gsap.ticker.remove(tick);
    height.disconnect();
    settled.kill();
    smooth.destroy();
    lenis = undefined;
  };
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
