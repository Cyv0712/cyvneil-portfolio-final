export interface XRayNote {
  title: string;
  plain: string;
  technical: string;
}

/** Shown in X-ray mode. Keys match the data-xray attribute on each section. */
export const xrayNotes: Record<string, XRayNote> = {
  intro: {
    title: "Name and portrait",
    plain: "The same dots spell the name, then rearrange into the photo as you scroll.",
    technical:
      "The heading and photo are sampled into point positions, and a Three.js shader blends between them. GSAP ScrollTrigger ties the blend to the scroll position. The real text stays in the page for screen readers.",
  },
  services: {
    title: "Services",
    plain: "Each service gets its own shape, made from the same dots.",
    technical: "Shapes are only built when they are about to be needed, and the headings slide in with GSAP SplitText.",
  },
  projects: {
    title: "Projects",
    plain: "Wide screens get a sideways reel. Phones get a simple vertical list.",
    technical:
      "The reel is one pinned horizontal tween, and each card’s tilt is tied to it. The “Try it here” demo is a separate download that starts only when someone goes for the button.",
  },
  results: {
    title: "Results",
    plain: "The big number is made of dots, and it is also ordinary text underneath.",
    technical: "Figures come from one typed data file, so the copy and the counters can’t disagree.",
  },
  experience: {
    title: "Experience and education",
    plain: "The roles and dates here match the resume you can download at the end of the page.",
    technical: "Ordinary HTML lists filled from typed data files, with no animation or pinning.",
  },
  how: {
    title: "Follow a click, before and after",
    plain: "The steps match the client’s real code. The slider works with a mouse, a finger or arrow keys.",
    technical: "The slider is a native range input driving a CSS clip-path, so it needed no library.",
  },
  stack: {
    title: "Tech stack",
    plain: "You fly through the list while the dots stream past.",
    technical: "CSS 3D transforms on real text, scrubbed by the scroll position. The same value moves the particles.",
  },
  testimonials: {
    title: "Client testimony",
    plain: "The quote appears line by line as you reach it.",
    technical: "SplitText splits the quote again whenever the text re-wraps, so the lines stay right at any width.",
  },
  contact: {
    title: "Contact",
    plain: "No form to fill in, just a direct email address.",
    technical: "If the device asks for reduced motion, the whole site becomes a plain page with no canvas at all.",
  },
};
