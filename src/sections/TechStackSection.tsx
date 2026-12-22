import { useRef } from "react";
import TechLogo from "../components/TechLogo";
import { stack } from "../data/site";
import { gsap, stage, useGSAP } from "../lib/scroll";
import { tier } from "../lib/tier";

const animated = tier !== "static";

/** Pinned: each group arrives from deep in the screen, then flies past you. */
export default function TechStackSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!animated) return;
      const groups = gsap.utils.toArray<HTMLElement>(".stack-group");
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: `+=${groups.length * 70}%`,
          pin: true,
          scrub: true,
          onUpdate: (self) => (stage.warp = self.progress * 7000),
        },
      });

      groups.forEach((group, i) => {
        const parts = group.querySelectorAll(".stack-part");
        // The first group is already in place when the section arrives.
        if (i > 0) {
          timeline.fromTo(
            parts,
            { z: -2200, opacity: 0 },
            { z: 0, opacity: 1, duration: 1, stagger: 0.05, ease: "power2.out" },
          );
        }
        timeline.to({}, { duration: 0.5 });
        if (i < groups.length - 1) {
          timeline.to(parts, { z: 750, opacity: 0, duration: 0.8, stagger: 0.03, ease: "power2.in" });
        }
      });
      gsap.set(groups.slice(1).flatMap((g) => [...g.querySelectorAll(".stack-part")]), { opacity: 0 });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-shape="warp"
      data-xray="stack"
      className={`page-x relative flex flex-col ${animated ? "h-svh overflow-clip py-8" : "gap-16 py-24"}`}
    >
      <h2 className="display text-2xl text-mango md:text-3xl">Tech Stack</h2>
      <div className={animated ? "relative flex-1 [perspective:900px]" : "flex flex-col gap-16"}>
        {stack.map((group) => (
          <div
            key={group.label}
            className={`stack-group flex flex-col justify-center gap-8 [transform-style:preserve-3d] ${
              animated ? "absolute inset-0 items-center text-center" : ""
            }`}
          >
            <h3 className="stack-part display text-[clamp(2.25rem,min(7vw,11svh),7rem)] leading-none">{group.label}</h3>
            <ul
              className={`flex max-w-5xl flex-wrap gap-x-[1em] gap-y-[0.5em] text-[clamp(1.35rem,3.2vw,3rem)] [transform-style:preserve-3d] ${
                animated ? "justify-center" : ""
              }`}
            >
              {group.items.map((tech) => (
                <li
                  key={tech}
                  className="stack-part flex items-center gap-[0.35em] [&_img]:!size-[0.85em] [&_span]:!size-[0.85em] [&_svg]:!size-[0.85em]"
                >
                  <TechLogo name={tech} />
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
