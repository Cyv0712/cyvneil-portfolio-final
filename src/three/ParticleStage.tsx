import { useEffect, useRef } from "react";
import { loadedTo } from "../lib/loader";
import { stage } from "../lib/scroll";
import { tier } from "../lib/tier";

/** The one canvas behind the page. three.js loads separately so text never waits on it. */
export default function ParticleStage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let scene: { dispose: () => void } | undefined;
    let cancelled = false;
    loadedTo(30);

    import("./scene")
      .then(async ({ createScene }) => {
        if (cancelled || !ref.current) return;
        loadedTo(65);
        const count = tier === "full" ? 24000 : 9000;
        const created = createScene(ref.current, count, tier === "full" ? 1.25 : 1.5);
        scene = created;
        await created.start();
      })
      // The page is complete without the canvas; the heading falls back on its own.
      .catch((error) => {
        console.warn("Particle stage unavailable", error);
        stage.onFail.forEach((listener) => listener());
      });

    return () => {
      cancelled = true;
      scene?.dispose();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-lvh w-full" />;
}
