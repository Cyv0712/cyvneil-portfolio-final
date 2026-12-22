import { useRef } from "react";
import { site } from "../data/site";
import { gsap, SplitText, useGSAP } from "../lib/scroll";
import { tier } from "../lib/tier";

/** The particle form for each service, in the order they are listed. */
const FORMS = ["layers", "window", "database", "loop", "network"];

export default function ServicesSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (tier === "static") return;
      gsap.utils.toArray<HTMLElement>(".service").forEach((service) => {
        const scrub = { trigger: service, start: "top 75%", end: "top 15%", scrub: true };
        const name = SplitText.create(service.querySelector("h3")!, { type: "words", mask: "words" });
        gsap.from(name.words, { yPercent: 110, stagger: 0.15, ease: "power3.out", scrollTrigger: scrub });
        gsap.from(service.querySelector("p"), { opacity: 0, x: -60, scrollTrigger: scrub });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" data-xray="services" className="page-x">
      {site.services.map((service, i) => (
        <article
          key={service.name}
          data-shape={FORMS[i % FORMS.length]}
          className="service flex min-h-svh flex-col justify-end pb-16 md:justify-center md:pb-0"
        >
          {i === 0 && <h2 className="display mb-6 text-2xl text-mango md:mb-10 md:text-3xl">Services</h2>}
          <h3 className="display max-w-[9em] text-[clamp(2.75rem,min(6.2vw,13svh),7rem)] leading-[0.95]">
            {service.name}
          </h3>
          <p className="mt-5 max-w-[34ch] text-lg leading-snug text-bone/80 md:mt-8 md:text-2xl">
            {service.description}
          </p>
        </article>
      ))}
    </section>
  );
}
