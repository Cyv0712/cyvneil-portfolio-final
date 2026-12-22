import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { tier } from "./tier";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// A phone's collapsing address bar shouldn't re-measure every trigger.
ScrollTrigger.config({ ignoreMobileResize: true });

/** Written by GSAP, read by the particle scene every frame (no React renders). */
export const stage = {
  /** 0 = name, 1 = portrait */
  mix: 0,
  opacity: 1,
  /** 0 = scattered, 1 = assembled */
  intro: 0,
  /** Sideways travel of the project reel, in px */
  reel: 0,
  /** Forward travel through the tech stack */
  warp: 0,
  /** How many particles are being drawn, 0 without a canvas */
  particles: 0,
  ready: false,
  onReady: new Set<() => void>(),
};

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

/** Smooth scrolling plus in-page links. Returns a cleanup. */
export function startScrolling() {
  if (tier === "static") return () => {};

  const smooth = new Lenis();
  lenis = smooth;
  smooth.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => smooth.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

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
    smooth.destroy();
    lenis = undefined;
  };
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
