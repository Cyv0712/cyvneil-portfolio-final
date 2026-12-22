import { useEffect, useRef, useState } from "react";
import { ScanLine } from "lucide-react";
import { xrayNotes } from "../data/xray";
import { gsap, stage } from "../lib/scroll";

/** Live figures, written straight to the page so they don't re-render anything. */
function Readout() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let frames = 0;
    let since = performance.now();
    const tick = () => {
      frames++;
      const now = performance.now();
      if (now - since < 500) return;
      const fps = Math.round((frames * 1000) / (now - since));
      const particles = stage.particles ? `, ${stage.particles.toLocaleString("en-US")} particles` : "";
      ref.current!.textContent = `${fps} frames per second${particles}`;
      frames = 0;
      since = now;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <p ref={ref} className="tabular-nums text-lagoon">
      Measuring…
    </p>
  );
}

/**
 * Explains how the section on screen was built. The note sits in one fixed panel
 * and the outlines take no space, so switching it on never moves the pinned sections.
 */
export default function XRay() {
  const [on, setOn] = useState(false);
  const [current, setCurrent] = useState("intro");

  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add("xray");
    // Whichever section crosses the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) setCurrent((hit.target as HTMLElement).dataset.xray!);
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    document.querySelectorAll("[data-xray]").forEach((section) => observer.observe(section));
    return () => {
      document.documentElement.classList.remove("xray");
      observer.disconnect();
    };
  }, [on]);

  const note = xrayNotes[current];

  return (
    <>
      <button
        type="button"
        aria-pressed={on}
        aria-label="X-ray mode: show how this page was built"
        title="Show how this page was built"
        onClick={() => setOn(!on)}
        className="fixed right-2 top-4 z-40 flex size-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-bone/45 bg-abyss font-semibold hover:border-mango aria-pressed:border-lagoon aria-pressed:bg-lagoon aria-pressed:text-abyss md:right-6 md:top-6 md:w-auto md:px-4"
      >
        <ScanLine className="size-5" aria-hidden />
        <span className="hidden md:inline">X-ray</span>
      </button>
      {on && (
        <aside
          aria-label="How this section was built"
          className="fixed inset-x-3 bottom-3 z-40 flex max-h-[45svh] flex-col gap-1.5 overflow-y-auto rounded-lg border border-lagoon bg-abyss p-4 text-sm leading-snug md:left-auto md:right-6 md:bottom-6 md:w-96 md:text-base"
        >
          <h2 className="display text-lg md:text-xl">{note.title}</h2>
          <p>{note.plain}</p>
          <p className="text-bone/70">{note.technical}</p>
          <Readout />
        </aside>
      )}
    </>
  );
}
