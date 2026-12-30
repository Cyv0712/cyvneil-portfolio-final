export interface Role {
  title: string;
  company: string;
  dates: string;
  /** One or two lines on the scale of the work, shown above the points */
  summary?: string;
  /** The heading is left out when a role has a single short list */
  groups: { heading?: string; points: string[] }[];
}

/** Matches the resume in public/, newest first. */
export const experience: Role[] = [
  {
    title: "Full-Stack Developer",
    company: "FirstCode.ai",
    dates: "July 2026 – December 2026",
    summary:
      "One of the main developers on Bark Buildings, a pet management platform for apartment communities: 600+ commits and 300+ completed tickets across 6 repositories in under six months.",
    groups: [
      {
        heading: "AI",
        points: [
          "Built an AI document parser that reads vaccine records and accommodation letters, with limits that keep AI costs under control.",
          "Built MCP tools that let staff set up organizations and properties through an AI assistant, with a preview and confirmation before sensitive actions.",
        ],
      },
      {
        heading: "Product",
        points: [
          "Redesigned the resident portal and property manager pages, including pet applications.",
          "Built staff tools for Pet of the Month, events and service providers, plus in-app and email notifications.",
          "Built compliance rules for rabies records, pet limits and accommodation requests.",
          "Extended registration to residents with more than one property and to groups of linked properties.",
          "Integrated Everfur and Google Maps.",
        ],
      },
      {
        heading: "Quality",
        points: [
          "Added per-user feature flags, so new features can be released to selected users first.",
          "Set up automated tests of the resident portal across phone, tablet and desktop in three browser engines.",
        ],
      },
      {
        heading: "Teamwork",
        points: [
          "Worked closely with our senior developer and project manager to clarify requirements, raise blockers and act on testing feedback.",
          "Took tickets from requirements to release, with merge requests, documentation and QA notes.",
        ],
      },
    ],
  },
  {
    title: "Web Developer/Software Engineering Intern",
    company: "Cultivate Systems Inc. (Farmtri AI)",
    dates: "January 26, 2026 – June 19, 2026",
    groups: [
      {
        points: [
          "Designed, built and shipped full-stack features across multiple repositories with Next.js and TypeScript.",
          "Designed relational database schemas and managed SQL migrations.",
          "Integrated email and auth APIs for secure account recovery.",
        ],
      },
    ],
  },
];
