import { useRef } from "react";
import TechLogo from "../components/TechLogo";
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
        gsap.from(service.querySelectorAll(".service-text"), { opacity: 0, x: -60, stagger: 0.12, scrollTrigger: scrub });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" className="page-x">
      {site.services.map((service, i) => (
        <article
          key={service.name}
          data-shape={FORMS[i % FORMS.length]}
          // The shape takes the top of a narrow screen and the right of a wide one.
          className="service flex min-h-svh flex-col justify-end pb-16 pt-[44svh] md:justify-center md:py-16"
        >
          {i === 0 && <h2 className="display mb-6 text-2xl text-mango md:mb-10 md:text-3xl">Services</h2>}
          <h3 className="display max-w-[9em] text-[clamp(2.75rem,min(6.2vw,13svh),7rem)] leading-[0.95]">
            {service.name}
          </h3>
          <p className="service-text mt-5 max-w-[34ch] text-pretty text-lg leading-snug text-bone/90 md:mt-7 md:max-w-[min(34ch,46vw)] lg:text-2xl">
            {service.description}
          </p>
          <ul className="mt-5 flex max-w-[52ch] flex-col gap-2.5 text-pretty leading-snug text-bone/70 md:mt-6 md:max-w-[min(52ch,46vw)] lg:text-lg">
            {service.details.map((detail) => (
              <li key={detail} className="service-text flex gap-3">
                <span className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-mango" aria-hidden />
                {detail}
              </li>
            ))}
          </ul>
          <ul className="service-text mt-6 flex max-w-[52ch] flex-wrap gap-x-5 gap-y-2.5 md:mt-7 md:max-w-[min(52ch,46vw)]" aria-label="Tools used">
            {service.stack.map((tech) => (
              <li key={tech} className="flex items-center gap-2">
                <TechLogo name={tech} />
                {tech}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
