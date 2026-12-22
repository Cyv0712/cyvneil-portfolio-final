import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import BeforeAfter from "../components/BeforeAfter";
import { inquirySteps } from "../data/howItWorks";
import { ScrollTrigger } from "../lib/scroll";
import { tier } from "../lib/tier";

const STEP_MS = 1900;

export default function HowItWorksSection() {
  /** The step being played, or null when all of them are shown evenly. */
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const timer = window.setTimeout(() => setActive(active + 1 < inquirySteps.length ? active + 1 : null), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <section id="how-it-works" data-xray="how" className="page-x flex flex-col gap-20 py-24 md:gap-28">
      <div className="flex flex-col gap-10">
        <div className="flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-3xl flex-col gap-4">
            <h2 className="display text-[clamp(2.25rem,6vw,5rem)] leading-[0.95]">Follow a click</h2>
            <p className="text-lg leading-snug text-bone/80 md:text-2xl">
              What happens when a buyer asks about a bike on Katingin Bikes.
            </p>
          </div>
          {tier !== "static" && (
            <button type="button" onClick={() => setActive(0)} className="button-primary cursor-pointer gap-2">
              <Play className="size-5" aria-hidden /> {active === null ? "Play" : "Start over"}
            </button>
          )}
        </div>

        <ol className="grid lg:grid-cols-5">
          {inquirySteps.map((step, i) => {
            const reached = active === null || i <= active;
            return (
              <li
                key={step.title}
                className={`relative border-l-2 pb-10 pl-6 transition-[opacity,border-color] duration-500 last:pb-0 lg:border-l-0 lg:border-t-2 lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-7 ${
                  reached ? "border-lagoon opacity-100" : "border-bone/20 opacity-40"
                }`}
              >
                <span
                  aria-hidden
                  className={`absolute -left-[9px] top-1 size-4 rounded-full transition-[background-color,scale] duration-500 lg:-top-[9px] lg:left-0 ${
                    i === active ? "scale-150 bg-mango" : reached ? "bg-lagoon" : "bg-bone/40"
                  }`}
                />
                <p className="text-lagoon">{step.where}</p>
                <h3 className="display mt-1 text-2xl leading-tight">{step.title}</h3>
                <p className="mt-2 max-w-[46ch] leading-snug text-bone/80">{step.plain}</p>
                {/* Opening one changes the page height, which the pinned sections below depend on. */}
                <details className="mt-1 max-w-[46ch]" onToggle={() => ScrollTrigger.refresh()}>
                  <summary className="flex min-h-11 cursor-pointer items-center text-mango underline underline-offset-4">
                    Technical detail
                  </summary>
                  <p className="leading-snug text-bone/80">{step.technical}</p>
                </details>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-col gap-8">
        <h2 className="display text-[clamp(2.25rem,6vw,5rem)] leading-[0.95]">Before and after</h2>
        <BeforeAfter />
      </div>
    </section>
  );
}
