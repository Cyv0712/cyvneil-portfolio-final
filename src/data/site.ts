export const site = {
  name: "Cyvneil Enriquez",
  firstName: "Cyvneil",
  fullName: "Cyvneil Gleine Enriquez",
  role: "Full-Stack Developer",
  tagline: "a full-stack developer who pairs solid engineering with AI-assisted workflows",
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
    },
    {
      name: "Frontend & UI",
      description:
        "Responsive, pixel-perfect interfaces in React, Vue, and Next.js with attention to layout, typography, and motion.",
    },
    {
      name: "Backend & APIs",
      description:
        "Reliable Node.js and Express APIs backed by PostgreSQL or MongoDB, with role-based access and clean, well-documented endpoints.",
    },
    {
      name: "Deployment & DevOps",
      description:
        "Dockerized deployments on self-hosted VPS infrastructure with CI/CD pipelines, analytics, and uptime monitoring.",
    },
    {
      name: "Integrations",
      description:
        "Wiring in the services your product needs: Cloudinary media, Resend email, Google Calendar booking, and more.",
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
