export const site = {
  name: "Cyvneil Enriquez",
  firstName: "Cyvneil",
  fullName: "Cyvneil Gleine Enriquez",
  role: "Full-Stack Developer",
  /** The first thing people read, so it leads with results. The middle part links to how the figure is counted. */
  intro: {
    before: "Full-stack developer. I built a motorcycle shop’s site that influenced ",
    result: "₱23.2M in sales value",
    after: ", and I’ve shipped over 300 tickets on a live product.",
  },
  about:
    "I'm a full-stack developer who builds web apps end to end, from polished interfaces to the APIs, databases, and deployments behind them. I pick up new technologies quickly and adapt to whatever the project needs, pairing solid engineering with AI-assisted workflows to ship fast without cutting corners. Let's build something great together!",
  location: "Cebu City, Philippines",
  country: "Philippines",
  email: "cyvenriquez1@gmail.com",
  timezoneNote: "Operating in Asia/Manila, synchronized to global client timelines.",
  education: {
    degree: "B.S. in Computer Engineering",
    school: "University of San Carlos",
    years: "2022 – 2026",
    certificates: [
      { name: "The Web Developer Bootcamp 2025", detail: "Colt Steele, 75 hours" },
      { name: "Google UI/UX Course", detail: "30 hours" },
    ],
  },
  /** Served from public/. This copy leaves out the phone number. */
  resume: "/Cyvneil_Enriquez_Resume.pdf",
  social: {
    github: "https://github.com/Cyv0712",
    linkedin: "https://www.linkedin.com/in/cyvneil",
    facebook: "https://www.facebook.com/ultra.magnus.0712",
  },
  services: [
    {
      name: "Full-Stack Web Apps",
      description:
        "End-to-end web applications, from database schema to polished UI, built to solve real business workflows.",
      details: [
        "React, Vue or Next.js in front and Node.js or .NET behind, picked to fit the project.",
        "PostgreSQL when records depend on each other, MongoDB when they vary, like the bikes in a dealer’s inventory.",
        "Followed all the way through, from the first schema to the fixes after launch.",
      ],
      stack: ["React", "Next.js", "TypeScript", "Node.js", ".NET", "PostgreSQL", "MongoDB"],
    },
    {
      name: "Frontend & UI",
      description:
        "Responsive, pixel-perfect interfaces in React, Vue, and Next.js with attention to layout, typography, and motion.",
      details: [
        "Reusable TypeScript components styled with Tailwind CSS, with Apollo and Redux keeping the screen in step with the server.",
        "Motion and 3D with GSAP and Three.js where they help, like on this page.",
        "Tested with Playwright on phone, tablet and desktop, in three browser engines.",
      ],
      stack: ["React", "Vue.js", "Next.js", "TypeScript", "Tailwind CSS", "Redux", "Apollo", "Three.js"],
    },
    {
      name: "Backend & APIs",
      description:
        "Reliable APIs with role-based access and clean, well-documented endpoints.",
      details: [
        "REST in Node.js and Express, or GraphQL and gRPC services in C# and .NET for larger systems.",
        "PostgreSQL, MongoDB or Neo4j to hold the data, and Redis to keep frequent lookups fast.",
        "Input checked again on the server, xUnit tests for the business rules, and OpenTelemetry, Serilog and Seq to trace problems.",
      ],
      stack: ["Node.js", "Express.js", ".NET", "GraphQL", "gRPC", "PostgreSQL", "MongoDB", "Neo4j", "Redis"],
    },
    {
      name: "Deployment & DevOps",
      description:
        "Dockerized deployments on self-hosted VPS infrastructure with CI/CD pipelines, analytics, and uptime monitoring.",
      details: [
        "GitHub Actions or GitLab CI to build, test and release each change.",
        "A Hostinger VPS for smaller sites, Kubernetes and Helm for larger systems, and Vercel or Render for a quick launch.",
        "Umami to show how the site is used, and Uptime Kuma to watch for downtime.",
      ],
      stack: ["Docker", "Kubernetes", "Helm", "GitHub Actions", "GitLab CI", "Hostinger", "Vercel"],
    },
    {
      name: "Integrations",
      description:
        "Wiring in the outside services your product needs, so they feel like part of it.",
      details: [
        "Google Calendar for bookings, Google Maps for locations, Resend for email and Cloudinary for photos.",
        "AI where it saves real work: a parser that reads uploaded documents, and MCP tools that let staff get things done through an assistant.",
        "If an outside service fails, people see a clear message and can try again.",
      ],
      stack: ["Google Calendar", "Google Maps", "Resend", "Cloudinary", "MCP"],
    },
  ],
} as const;

export const stack = [
  { label: "Languages & Frontend", items: ["JavaScript", "TypeScript", "C#", "HTML5", "CSS3", "React", "Vue.js", "Redux", "Apollo", "Tailwind CSS", "Bootstrap"] },
  { label: "Backend & Storage", items: ["Node.js", "Express.js", ".NET", "GraphQL", "gRPC", "PostgreSQL", "MongoDB", "MySQL", "Neo4j", "Redis", "RESTful APIs"] },
  { label: "DevOps & Tooling", items: ["Git", "GitLab CI", "Docker", "Kubernetes", "Helm", "Hostinger", "Cloudinary", "Vite", "Vercel", "Render", "Resend"] },
  { label: "Testing & Observability", items: ["Playwright", "xUnit", "OpenTelemetry", "Serilog", "Seq"] },
  { label: "AI", items: ["Claude", "Gemini", "Cursor", "Claude Design", "Google Stitch"] },
] as const;

export const contactBlurb = "Need a full-stack developer? Send me a message and I\u2019ll get back to you within a day.";
