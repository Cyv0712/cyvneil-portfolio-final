import { shot, type Shot } from "./shots";

export interface Project {
  slug: string;
  title: string;
  category: string;
  description: string;
  /** Left out when the site is no longer online */
  liveUrl?: string;
  repoUrl?: string;
  tech: string[];
  image: Shot;
  /** object-position for the main (tall) image */
  imagePosition?: string;
  /** AI tools used while building the project, shown in the card's bottom-left tile */
  aiTools?: string[];
  /** Heading for the AI tile, e.g. how fast it shipped. Defaults to "AI-assisted". */
  aiNote?: string;
  /** What we were responsible for, shown prominently */
  ownership?: { statement: string; areas: string[] };
  /** A measured result, linked to the results section */
  result?: string;
  /** Has a working demo that opens on this page */
  demo?: boolean;
  /** Extra screenshots, shown only in the marquee */
  gallery?: Shot[];
}

export const projects: Project[] = [
  {
    slug: "bark-buildings",
    title: "Bark Buildings",
    category: "FirstCode",
    description:
      "Pet-friendly living platform for multifamily properties, making pet registration feel like a benefit for residents and helping properties grow pet revenue.",
    liveUrl: "https://www.barkbuildings.com",
    tech: ["React", "TypeScript", "GraphQL", ".NET", "gRPC", "Neo4j", "PostgreSQL", "Redis", "Kubernetes"],
    ownership: {
      statement: "We didn’t just ship features. We owned them end to end.",
      areas: [
        "Front end",
        "Back end",
        "API integration",
        "Document parser",
        "MCP",
        "Everfur integration",
        "Testing",
        "Playwright",
        "Bug fixes",
      ],
    },
    image: shot("bark-buildings.webp", 1440),
    gallery: [shot("bark-buildings-pets.webp", 1600), shot("bark-buildings-sign-in.webp", 1600)],
    imagePosition: "center",
  },
  {
    slug: "katingin-bikes",
    title: "Katingin Bikes",
    category: "Client",
    description:
      "Inventory site and admin panel for a pre-owned motorcycle shop, self-hosted on a Hostinger VPS with Umami analytics and Uptime Kuma monitoring.",
    liveUrl: "https://katinginbikes.com",
    repoUrl: "https://github.com/Cyv0712/katingin-bikes",
    tech: ["React 19", "Node.js", "Express", "MongoDB", "Cloudinary", "Hostinger VPS"],
    aiTools: ["Claude", "Gemini", "Google AI Studio"],
    aiNote: "AI-assisted, site was live within 2 weeks",
    image: shot("katingin-bikes-home.webp", 1600),
    imagePosition: "center",
    demo: true,
    result: "₱23.2M in sales value influenced",
    gallery: [
      shot("katingin-bikes-inventory.webp", 1600),
      shot("katingin-bikes-detail.webp", 1600),
      shot("katingin-bikes-financing.webp", 1600),
      shot("katingin-bikes-admin.webp", 1406),
    ],
  },
  {
    slug: "f15-showcase",
    title: "F-15E Strike Eagle",
    category: "3D Showcase",
    description:
      "Scroll-driven 3D showcase of the F-15E fighter jet: airframe, performance figures, weapon loadouts, and launch and flare sequences.",
    liveUrl: "https://f15-showcase.vercel.app",
    tech: ["React", "Three.js", "React Three Fiber", "Tailwind CSS", "Motion", "Vite"],
    image: shot("f15-showcase.webp", 1440),
    imagePosition: "25% center",
  },
  {
    slug: "jett-lau-done-deal",
    title: "Jett Lau Done Deal",
    category: "Client",
    description:
      "Big-bike inventory site with a strong brand story and one-tap inquiries over WhatsApp, Viber, or Messenger.",
    liveUrl: "https://jettlaudonedeal.com",
    repoUrl: "https://github.com/Cyv0712/jett-lau-done-deal",
    tech: ["React 19", "Vite", "Node.js", "Express", "MongoDB", "Cloudinary"],
    aiTools: ["Claude", "Gemini", "Google AI Studio"],
    aiNote: "AI-assisted, site was live within 2 weeks",
    image: shot("jett-lau-done-deal.webp", 1024),
    imagePosition: "22% top",
  },
  {
    slug: "barangay-talamban-case-management-system",
    title: "Barangay Talamban Case Management System (SaaS)",
    category: "Thesis",
    description:
      "Case management system for barangay staff, Dockerized on a Hostinger VPS with automated GitHub Actions CI/CD.",
    tech: ["Vue.js", "Node.js", "PostgreSQL", "Docker", "GitHub Actions"],
    aiTools: ["Cursor Composer", "Claude", "Grok", "v0 by Vercel"],
    aiNote: "AI-assisted, site was live in about 90 days",
    image: shot("barangay-talamban-case-management-system.svg"),
  },
  {
    slug: "farm-desk",
    title: "Farm-Desk",
    category: "Farmtri AI",
    description:
      "Internal desk tool at Farmtri for tracking tickets and day-to-day org workflows.",
    liveUrl: "https://desk.farmtri.ai",
    tech: ["Next.js 16", "Supabase", "TypeScript", "Tailwind CSS"],
    aiTools: ["Cursor Composer", "Claude", "Grok"],
    image: shot("farm-desk.svg"),
    imagePosition: "left top",
  },
  {
    slug: "farmjournal-web-app",
    title: "FarmJournal",
    category: "Farmtri AI",
    description:
      "Farm management app farmers use day to day: signup, forms, and screens wired to live data.",
    liveUrl: "https://journal.farmtri.ai/signup/",
    tech: ["Next.js 16", "Supabase", "TypeScript", "Tailwind CSS"],
    aiTools: ["Cursor Composer", "Claude", "Grok"],
    image: shot("farmjournal-web-app.svg"),
  },
];
