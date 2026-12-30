import { useRef } from "react";
import SystemDiagram, { tellStory } from "../components/SystemDiagram";
import portrait from "../assets/portrait/portrait.webp";
import { site } from "../data/site";
import { closeRing, dismissLoader, removeLoader } from "../lib/loader";
import { anchors, gsap, openingOver, SplitText, stage, useGSAP } from "../lib/scroll";
import { tier } from "../lib/tier";

const animated = tier !== "static";

function ContactLink({ className = "button-primary" }: { className?: string }) {
  return (
    <a href="#contact" className={className}>
      Contact Me
    </a>
  );
}

/**
 * Hero and About share one screen. Scrolling keeps it pinned while the name
 * breaks apart and re-forms as the portrait.
 */
export default function IntroSection() {
  const root = useRef<HTMLDivElement>(null);

  // The opening, as one shot: the loading ring turns out to be the particles, opens
  // into a galaxy, collapses, and bursts out as the name. The real heading stays in
  // the page, invisible, and only shows if the canvas can't.
  useGSAP(
    () => {
      if (!animated) return;
      const copy = gsap.utils.toArray<HTMLElement>(".hero-copy > *");
      gsap.set("h1", { opacity: 0 });
      gsap.set(copy, { opacity: 0, y: 24 });
      gsap.set(stage, { arrive: 0, open: 0, spin: 0, fall: 0, intro: 0 });

      const system = root.current!.querySelector<HTMLElement>("[data-system]")!;
      const story = tellStory(system);
      const opening = gsap
        .timeline({
          paused: true,
          onComplete: () => {
            removeLoader();
            story.play();
            openingOver();
          },
        })
        .add(closeRing())
        .to(stage, { arrive: 1, duration: 0.15, ease: "none" }, 0.5)
        .to(stage, { spin: 8, duration: 1.5, ease: "power1.in" }, 0.5)
        .to(stage, { open: 1, duration: 0.85, ease: "power2.inOut" }, 0.65)
        .to(stage, { fall: 1, duration: 0.65, ease: "none" }, 1.35)
        .to(stage, { intro: 1, duration: 1.35, ease: "none" }, 1.92)
        .to(copy, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.1 }, 2.6)
        // Its labels mean nothing without the particles, so only the paths that have them show it.
        .to(system, { opacity: 1, duration: 0.5 }, 2.75);

      // Nobody waits for the show: without particles the page appears as plain text.
      let plain = false;
      let limit = 0;
      const showPlain = () => {
        if (plain || opening.time() > 0) return;
        plain = true;
        dismissLoader();
        gsap.to(["h1", ...copy], { opacity: 1, y: 0, duration: 0.5 });
      };
      // Five seconds from the start of the visit, so a slow connection isn't made to wait twice.
      // A tab opened in the background only starts counting once someone looks at it.
      // Once the particles are here and only need putting together, a slow device gets a little longer.
      const giveUp = () => {
        if (stage.arrived) limit = window.setTimeout(showPlain, 1500);
        else showPlain();
      };
      const startLimit = () => {
        if (!document.hidden) limit ||= window.setTimeout(giveUp, Math.max(1500, 5000 - performance.now()));
      };
      startLimit();
      document.addEventListener("visibilitychange", startLimit);

      const play = () => {
        window.clearTimeout(limit);
        if (plain) {
          // Too late for the opening, so just trade the heading for its particles.
          gsap.set(stage, { intro: 1 });
          gsap.to(stage, { arrive: 1, duration: 0.5 });
          gsap.to("h1", { opacity: 0, duration: 0.5 });
          gsap.to(system, { opacity: 1, duration: 0.5, onComplete: () => void story.play() });
          openingOver();
        } else {
          opening.play();
        }
      };
      // Building the scene blocks the page for a moment. Starting a beat later keeps that out of the animation.
      const start = gsap.delayedCall(0.1, play).pause();
      // On a fast connection it also waits until 1.2s into the visit, or the loader would be gone before it's seen.
      const onReady = () => {
        window.clearTimeout(limit);
        start.delay(Math.max(0.1, 1.2 - performance.now() / 1000)).restart(true);
      };
      if (stage.ready) onReady();
      else stage.onReady.add(onReady);
      const onFail = () => {
        showPlain();
        openingOver();
      };
      stage.onFail.add(onFail);
      // A phone short of memory can take the particles away. The words they spelled have to come back.
      const onLost = (lost: boolean) => {
        if (lost && !plain) opening.progress(1);
        gsap.to("h1", { opacity: lost ? 1 : 0, duration: 0.3, overwrite: true });
        gsap.to(system, { opacity: lost ? 0 : 1, duration: 0.3, overwrite: true });
      };
      stage.onLost.add(onLost);

      // Any input hurries it along.
      const skip = () => {
        if (stage.ready && !plain) {
          if (opening.paused()) {
            start.pause();
            play();
          }
          opening.timeScale(5);
        } else showPlain();
      };
      const onScroll = () => window.scrollY > 10 && skip();
      const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      events.forEach((e) => window.addEventListener(e, skip, { passive: true }));
      window.addEventListener("scroll", onScroll, { passive: true });

      return () => {
        window.clearTimeout(limit);
        document.removeEventListener("visibilitychange", startLimit);
        stage.onReady.delete(onReady);
        stage.onFail.delete(onFail);
        stage.onLost.delete(onLost);
        events.forEach((e) => window.removeEventListener(e, skip));
        window.removeEventListener("scroll", onScroll);
      };
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!animated) return;
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=160%",
          pin: true,
          scrub: true,
        },
      });
      timeline
        .to(".hero-layer", { autoAlpha: 0, duration: 0.1 }, 0.02)
        .fromTo(stage, { mix: 0 }, { mix: 1, duration: 0.66, immediateRender: false }, 0.05)
        .fromTo(".about-title", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.12 }, 0.42)
        .fromTo(".about-text", { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.45)
        .fromTo(".about-photo", { opacity: 0 }, { opacity: 1, duration: 0.14 }, 0.7)
        .fromTo(stage, { opacity: 1 }, { opacity: 0, duration: 0.12, immediateRender: false }, 0.76)
        .fromTo(".about-cta", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.82)
        // Hold the finished screen for a moment before releasing the pin.
        .to({}, { duration: 0.1 }, 0.9);

      const st = timeline.scrollTrigger!;
      const at = (progress: number) => st.start + (st.end - st.start) * progress;
      anchors.set("#about", () => at(0.95));

      // Lines light up on their own trigger: they re-split when the text re-wraps,
      // and rebuilding the pinned timeline for that would lose the scroll position.
      const split = SplitText.create(".about-text", {
        type: "lines",
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.lines,
            { opacity: 0.08 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.5,
              scrollTrigger: {
                start: () => at(0.46),
                end: () => at(0.84),
                scrub: true,
                // Measured after the pin above, whose position these depend on.
                refreshPriority: -1,
              },
            },
          ),
      });

      return () => {
        anchors.delete("#about");
        split.revert();
      };
    },
    { scope: root },
  );

  // The stacked layout only exists when animating; otherwise these are two ordinary sections.
  const layer = animated ? "absolute inset-0" : "min-h-svh";

  return (
    <div ref={root} data-stage className={`relative ${animated ? "h-svh overflow-hidden" : ""}`}>
      <header className={`hero-layer ${layer} page-x flex flex-col justify-end pb-6 md:pb-12`}>
        {animated && <SystemDiagram />}
        <div className="flex flex-col gap-5 md:gap-10">
          <h1 className="display text-[clamp(3rem,min(19vw,28svh),17rem)] leading-[0.86]">
            <span data-particle-text className="block w-max">
              Hi, I&rsquo;m
            </span>{" "}
            <span data-particle-text className="block w-max">
              {site.firstName}
            </span>
          </h1>
          {/* Every extra line pushes the name up into the diagram, so on short, wide windows this stays low:
              smaller words, with the buttons beside them. */}
          <div className="hero-copy flex flex-col items-start justify-between gap-4 md:gap-5 lg:flex-row lg:items-end md:landscape:flex-row md:landscape:items-end">
            <p className="max-w-2xl text-pretty leading-snug text-bone/80 sm:text-lg md:portrait:text-2xl min-[1200px]:text-2xl">
              {site.intro.before}
              <a href="#results" className="text-bone underline decoration-mango underline-offset-4 hover:text-mango">
                {site.intro.result}
              </a>
              {site.intro.after}
            </p>
            {/* On phones they share the width, so that all three fit on one line and the diagram keeps its room. */}
            <div className="flex w-full shrink-0 flex-wrap gap-2 *:grow *:justify-center *:px-2 sm:w-auto sm:gap-3 sm:*:grow-0 sm:*:px-6">
              <a href="#projects" className="button-primary">
                See my work
              </a>
              <a href={site.resume} target="_blank" rel="noopener" className="button-ghost">
                Resume
              </a>
              <ContactLink className="button-ghost max-[350px]:hidden" />
            </div>
          </div>
        </div>
      </header>

      <section
        id="about"
        className={`${layer} page-x pointer-events-none flex flex-col-reverse justify-end gap-5 py-6 md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center md:gap-12 md:py-0`}
      >
        <div className="flex flex-col items-start gap-4 md:gap-8">
          <h2 className="about-title display text-[clamp(2.5rem,7vw,6.5rem)] leading-none">About me</h2>
          <p className="about-text max-w-[34ch] text-[clamp(1rem,2vw,1.75rem)] leading-snug">{site.about}</p>
          <div className="about-cta pointer-events-auto">
            <ContactLink />
          </div>
        </div>
        <div className="relative min-h-0 flex-1 md:h-[88svh]">
          <img
            data-particle-photo
            // It only shows after some scrolling, so it lets the opening download first.
            fetchPriority="low"
            src={portrait}
            alt={`${site.fullName} in a graduation gown`}
            width={896}
            height={1194}
            className="about-photo absolute inset-0 h-full w-full object-contain object-bottom [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
          />
        </div>
      </section>
    </div>
  );
}
