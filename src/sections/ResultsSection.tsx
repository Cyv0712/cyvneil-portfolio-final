import { useRef } from "react";
import { results } from "../data/results";
import { gsap, useGSAP } from "../lib/scroll";
import { tier } from "../lib/tier";
import { useSpelled } from "../lib/useSpelled";

export default function ResultsSection() {
  const root = useRef<HTMLElement>(null);
  const spelled = useSpelled();

  useGSAP(
    () => {
      if (tier === "static") return;
      gsap.utils.toArray<HTMLElement>(".result-count").forEach((el) => {
        const count = { n: 0 };
        gsap.to(count, {
          n: Number(el.dataset.value),
          duration: 1.6,
          ease: "power2.out",
          onStart: () => void (el.textContent = "0"),
          onUpdate: () => void (el.textContent = String(Math.round(count.n))),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="results" data-shape="talk" data-xray="results" className="page-x flex min-h-svh flex-col justify-center gap-8 py-20">
      <h2 className="display text-2xl text-mango md:text-3xl">What the site did for {results.client}</h2>

      <div className="flex flex-col gap-3">
        <p
          data-talk
          className={`display w-max text-[clamp(4rem,min(19vw,28svh),17rem)] leading-none ${spelled ? "opacity-0" : ""}`}
        >
          {results.headline}
        </p>
        {/* The particle lettering is decorative, so the figure stays readable here. */}
        <p className="max-w-2xl text-lg leading-snug md:text-2xl">{results.headlineNote}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-bone/20 pt-8 lg:grid-cols-4">
        {results.stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse justify-end gap-1">
            <dt className="max-w-[24ch] text-bone/70">{stat.label}</dt>
            <dd className="display text-[clamp(2.25rem,5vw,4.5rem)] leading-none text-lagoon">
              <span className="result-count" data-value={stat.value}>
                {stat.value}
              </span>
              {stat.suffix}
            </dd>
          </div>
        ))}
      </dl>

      <ul className="grid gap-4 text-lg leading-snug md:grid-cols-3 md:gap-8">
        {results.value.map((line) => (
          <li key={line} className="border-l-2 border-mango pl-4">
            {line}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <a href="#contact" className="button-primary">
          Get results like this
        </a>
        <p className="max-w-md text-sm text-bone/60">{results.source}</p>
      </div>
    </section>
  );
}
