import { gsap, stage } from "../lib/scroll";

/**
 * Where each part sits: beside the name on wide screens, in the space above it on tall ones.
 * The backend comes first, and the order matches the shapes in three/system.ts.
 */
const PARTS = [
  { name: "Backend", at: "landscape:left-[70%] landscape:top-[31%] portrait:left-1/2 portrait:top-[48%]" },
  { name: "Frontend", at: "landscape:left-[48%] landscape:top-[15%] portrait:left-[18%] portrait:top-[12.5%]" },
  { name: "Redis", at: "landscape:left-[89%] landscape:top-[15%] portrait:left-[82%] portrait:top-[12.5%]" },
  { name: "Database", at: "landscape:left-[91%] landscape:top-[48%] portrait:left-[18%] portrait:top-[83.5%]" },
  { name: "Google Calendar", at: "landscape:left-[79%] landscape:top-[71%] portrait:left-[82%] portrait:top-[83.5%]" },
];
const [BACKEND, FRONTEND, REDIS, DATABASE, CALENDAR] = PARTS.keys();

/** One booking, from the click to the answer. */
const STORY: { from: number; to: number; says: string; reply?: boolean }[] = [
  { from: FRONTEND, to: BACKEND, says: "Book Tuesday, 10:00" },
  { from: BACKEND, to: REDIS, says: "Hold that slot" },
  { from: REDIS, to: BACKEND, says: "Held", reply: true },
  { from: BACKEND, to: DATABASE, says: "Save the booking" },
  { from: DATABASE, to: BACKEND, says: "Saved", reply: true },
  { from: BACKEND, to: CALENDAR, says: "Add it to the calendar" },
  { from: CALENDAR, to: BACKEND, says: "Added", reply: true },
  { from: BACKEND, to: FRONTEND, says: "You’re booked", reply: true },
];

/** Plays the story on a loop, one message at a time. */
export function tellStory(root: HTMLElement) {
  const says = gsap.utils.toArray<HTMLElement>("[data-says]", root);
  const story = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.4 });
  STORY.forEach(({ from, to, says: words, reply }, i) => {
    const at = i * 1.15;
    const line = stage.lines[(from || to) - 1];
    // The line runs from the backend outwards, so a message coming in travels it in reverse.
    const [start, end, way] = to === BACKEND ? [1, 0, -1] : [0, 1, 1];
    story
      .call(() => void (says[from].textContent = words), undefined, at)
      .set(says[from], { color: reply ? "#ffb347" : "#4fe0c6" }, at)
      .fromTo(says[from], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.2, immediateRender: false }, at)
      .to(stage.busy, { [from]: 1, duration: 0.2 }, at)
      .set(line, { head: start, way, reply: reply ? 1 : 0 }, at + 0.2)
      .to(line, { head: end, duration: 0.7, ease: "power1.inOut" }, at + 0.2)
      .set(line, { way: 0 }, at + 0.92)
      .to(stage.busy, { [from]: 0, duration: 0.3 }, at + 0.6)
      .to(stage.busy, { [to]: 1, duration: 0.15 }, at + 0.85)
      .to(says[from], { opacity: 0, duration: 0.2 }, at + (i === STORY.length - 1 ? 2.2 : 0.98));
  });
  story.to(stage.busy, { [FRONTEND]: 0, duration: 0.4 }, ">-0.2");
  return story;
}

/** Labels for the particle system, and the boxes it is drawn in. Only of use when the particles are there. */
export default function SystemDiagram() {
  return (
    <div
      data-system
      aria-hidden="true"
      className="pointer-events-none opacity-0 [container-type:size] landscape:absolute landscape:inset-0 portrait:relative portrait:min-h-0 portrait:flex-1"
    >
      {PARTS.map(({ name, at }) => (
        <div
          key={name}
          className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center whitespace-nowrap text-sm leading-tight lg:text-base xl:text-lg ${at}`}
        >
          <div
            data-node
            className="landscape:size-[min(12cqw,18.5cqh)] portrait:size-[min(24cqw,16.5cqh)]"
          />
          <span className="mt-1.5 font-semibold lg:mt-2.5">{name}</span>
          {/* Small phones only have room for the icons and their names. */}
          <span data-says className="h-[1.25em] [@container(max-height:22rem)]:hidden" />
        </div>
      ))}
    </div>
  );
}
