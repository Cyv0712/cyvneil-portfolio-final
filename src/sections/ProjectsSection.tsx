import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import TechLogo from "../components/TechLogo";
import TryDemoButton from "../demo/TryDemoButton";
import { projects, type Project } from "../data/projects";
import { gsap, opened, scrollToY, ScrollTrigger, stage, useGSAP } from "../lib/scroll";
import { tier } from "../lib/tier";

const REEL_QUERY = "(min-width: 1024px)";

/** The sideways reel needs a wide, capable screen; everything else stacks. */
function useReel() {
  const [wide, setWide] = useState(() => window.matchMedia(REEL_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(REEL_QUERY);
    const onChange = () => setWide(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return tier === "full" && wide;
}

/** True once the opening is over and the connection is free for screenshots. */
function useOpened() {
  const [done, setDone] = useState(false);
  useEffect(() => void opened.then(() => setDone(true)), []);
  return done;
}

function Spread({ project, reel, eager }: { project: Project; reel: boolean; eager: boolean }) {
  const shots = [project.image, ...(project.gallery ?? [])];
  const [chosen, setChosen] = useState(0);
  const [shot, setShot] = useState(0);
  const latest = useRef(0);
  const sizes = reel ? "65vw" : "(min-width: 890px) 800px, 94vw";

  const fetchShot = (i: number) => {
    const img = new Image();
    img.sizes = sizes;
    img.srcset = shots[i].srcSet ?? "";
    img.src = shots[i].src;
    return img.decode();
  };
  // The one on show stays until the next has arrived, as each is fitted to the frame in its own way.
  const choose = async (i: number) => {
    setChosen(i);
    latest.current = i;
    await fetchShot(i).catch(() => {});
    if (latest.current === i) setShot(i);
  };

  const screenshot = (
    <img
      data-shot
      src={shots[shot].src}
      srcSet={shots[shot].srcSet}
      sizes={sizes}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`w-full rounded-lg ${shot === 0 ? "object-cover" : "bg-deep object-contain"} shadow-[0_40px_120px_-20px_rgb(79_224_198/0.35)] ${
        reel ? "aspect-[16/10] max-h-[72svh]" : "aspect-video"
      }`}
      style={{ objectPosition: shot === 0 ? (project.imagePosition ?? "center top") : "center top" }}
    />
  );

  return (
    <article
      className={`spread page-x ${
        reel
          ? "grid h-svh w-screen shrink-0 grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-12"
          : "flex min-h-svh flex-col-reverse justify-center gap-8 py-16"
      }`}
    >
      <div className="flex min-w-0 flex-col items-start gap-[min(1.25rem,2svh)]">
        <p className="text-lg text-lagoon">{project.category}</p>
        <h3
          className={`spread-title display relative z-10 leading-[0.92] ${
            reel
              ? project.title.length > 24
                ? "text-[min(3vw,6svh)]"
                : "text-[min(5vw,11svh)]"
              : "text-[clamp(2.25rem,9vw,4.5rem)]"
          }`}
        >
          {project.title}
        </h3>
        <p className="max-w-[44ch] text-base leading-snug text-bone/80 xl:text-xl">{project.description}</p>
        {project.ownership && (
          <div className="border-l-4 border-mango pl-4">
            <p className="display text-[clamp(1.25rem,min(1.9vw,3.6svh),2rem)] leading-tight">
              {project.ownership.statement}
            </p>
            <ul aria-label="What I built" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-semibold text-lagoon">
              {project.ownership.areas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>
        )}
        {project.result && (
          <a href="#results" className="nav-link display gap-2 text-xl text-lagoon underline">
            {project.result}
          </a>
        )}
        <ul aria-label="Built with" className="flex max-w-md flex-wrap gap-x-4 gap-y-1 text-mango">
          {project.tech.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {project.aiTools && (
          <div>
            <p className="mb-2 text-sm text-bone/60">{project.aiNote ?? "AI-assisted"}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {project.aiTools.map((tool) => (
                <li key={tool} className="flex items-center gap-2">
                  <TechLogo name={tool} />
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-3 pt-1">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="button-primary gap-2">
              Live Project <ArrowUpRight className="size-5" aria-hidden />
            </a>
          )}
          {project.demo && <TryDemoButton />}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="button-ghost gap-2">
              <Github className="size-5" aria-hidden /> Source Code
            </a>
          )}
        </div>
      </div>

      <div className={`min-w-0 [perspective:1400px] ${reel ? "" : "w-full max-w-3xl"}`}>
        <div className={`spread-shot ${reel ? "will-change-transform" : ""}`}>
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden className="block">
              {screenshot}
            </a>
          ) : (
            screenshot
          )}
          {shots.length > 1 && (
            <div className="mt-3 flex gap-2">
              {shots.map(({ thumb }, i) => (
                <button
                  key={thumb}
                  type="button"
                  onPointerEnter={() => void fetchShot(i).catch(() => {})}
                  onClick={() => void choose(i)}
                  aria-label={`Show ${project.title} screenshot ${i + 1}`}
                  aria-pressed={i === chosen}
                  className="h-11 w-full max-w-24 cursor-pointer overflow-hidden rounded opacity-45 transition-opacity aria-pressed:opacity-100 aria-pressed:outline-2 aria-pressed:outline-mango md:h-14"
                >
                  <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
          {project.credit && (
            <p className="mt-3 text-sm text-bone/60">
              Photo:{" "}
              <a href={project.credit.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-mango">
                {project.credit.photo}
              </a>{" "}
              by {project.credit.author},{" "}
              <a href={project.credit.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-mango">
                {project.credit.licence}
              </a>
              , {project.credit.changes}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ProjectsSection() {
  const reel = useReel();
  const eager = useOpened() && reel;
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const goTo = useRef<(panel: HTMLElement) => void>(() => {});

  useGSAP(
    () => {
      if (tier === "static") return;
      const spreads = gsap.utils.toArray<HTMLElement>(".spread");

      if (!reel) {
        spreads.forEach((spread) => {
          gsap.from(spread.querySelector(".spread-shot"), {
            rotationX: 38,
            scale: 0.8,
            y: 80,
            transformPerspective: 900,
            scrollTrigger: { trigger: spread, start: "top 90%", end: "top 20%", scrub: true },
          });
        });
        goTo.current = () => {};
        return;
      }

      const distance = () => track.current!.scrollWidth - window.innerWidth;
      const move = gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          // Less scrolling than sideways travel, so the reel doesn't drag.
          end: () => `+=${distance() * 0.6}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => (stage.reel = self.progress * distance() * 0.6),
        },
      });
      goTo.current = (panel) => {
        const { start, end } = move.scrollTrigger!;
        scrollToY(start + (Math.min(panel.offsetLeft, distance()) / distance()) * (end - start));
      };

      // One timeline per spread: separate enter and exit tweens on the same
      // screenshot could leave it stuck at a tilt after jumping around.
      spreads.forEach((spread) => {
        const shot = spread.querySelector(".spread-shot");
        gsap
          .timeline({
            scrollTrigger: { trigger: spread, containerAnimation: move, start: "left right", end: "right left", scrub: true },
          })
          .fromTo(
            shot,
            { rotationY: -48, scale: 0.72, z: -200 },
            { rotationY: 0, scale: 1, z: 0, duration: 1, ease: "power1.out" },
            0,
          )
          .fromTo(spread.querySelector(".spread-title"), { x: "28vw" }, { x: 0, duration: 1, ease: "none" }, 0)
          .to(shot, { rotationY: 30, scale: 0.85, duration: 1, ease: "power1.in" }, 1);
      });

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [reel], revertOnUpdate: true },
  );

  // Fetch and decode the screenshots before the reel reaches them, to avoid a hitch.
  useEffect(() => {
    if (!eager) return;
    const shots = root.current!.querySelectorAll<HTMLImageElement>("[data-shot]");
    shots.forEach((img) => void img.decode().catch(() => {}));
  }, [eager]);

  return (
    <section
      ref={root}
      id="projects"
      data-shape="grid"
      className={reel ? "h-svh overflow-clip" : ""}
      // Tabbing to an off-screen spread scrolls the reel to it.
      onFocus={(event) => {
        const panel = (event.target as HTMLElement).closest<HTMLElement>(".panel, .spread");
        if (panel && event.target.matches(":focus-visible")) goTo.current(panel);
      }}
    >
      <div ref={track} className={reel ? "flex w-max" : ""}>
        <header
          className={`panel page-x flex flex-col justify-center gap-8 ${
            reel ? "h-svh w-[75vw] shrink-0" : "min-h-[70svh] py-16"
          }`}
        >
          <h2 className="display text-[clamp(4rem,min(15vw,30svh),16rem)] leading-none">Projects</h2>
          <ul className="display flex flex-col gap-2 text-xl text-bone/60 md:text-2xl">
            {projects.map((project) => (
              <li key={project.slug}>{project.title}</li>
            ))}
          </ul>
        </header>
        {projects.map((project) => (
          <Spread key={project.slug} project={project} reel={reel} eager={eager} />
        ))}
      </div>
    </section>
  );
}
