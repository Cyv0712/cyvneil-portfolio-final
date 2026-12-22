import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { testimonials } from "../data/testimonials";
import { gsap, SplitText, useGSAP } from "../lib/scroll";
import { tier } from "../lib/tier";

export default function TestimonialsSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (tier === "static") return;
      gsap.utils.toArray<HTMLElement>(".quote").forEach((quote) => {
        SplitText.create(quote, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              stagger: 0.12,
              ease: "power3.out",
              scrollTrigger: { trigger: quote, start: "top 85%", end: "top 25%", scrub: true },
            }),
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="testimonials"
      data-shape="wave"
      data-xray="testimonials"
      className="page-x flex min-h-svh flex-col justify-center gap-12 py-24"
    >
      <h2 className="display text-2xl text-mango md:text-3xl">Client Testimonies</h2>
      {testimonials.map((item) => (
        <figure key={item.id} className="flex max-w-6xl flex-col gap-10">
          <blockquote>
            <p className="quote display text-[clamp(1.4rem,2.9vw,3rem)] leading-[1.2] [font-weight:500]">
              &ldquo;{item.quote}&rdquo;
            </p>
          </blockquote>
          <figcaption className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="flex items-center gap-4">
              <img
                src={item.image}
                alt={`${item.businessName} logo`}
                loading="lazy"
                className="size-16 rounded-full bg-black object-contain"
              />
              <div>
                <p className="text-xl font-semibold">{item.businessName}</p>
                <p className="text-bone/60">
                  {item.authorName}
                  {item.authorRole ? `, ${item.authorRole}` : null}
                </p>
              </div>
            </div>
            <a href={item.businessUrl} target="_blank" rel="noopener noreferrer" className="button-ghost gap-2">
              Visit site <ArrowUpRight className="size-5" aria-hidden />
            </a>
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
