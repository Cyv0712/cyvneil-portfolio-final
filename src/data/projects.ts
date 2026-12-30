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
  /** My own part in a team project, shown prominently. Matches the role in experience.ts. */
  ownership?: { statement: string; areas: string[] };
  /** A measured result, linked to the results section */
  result?: string;
  /** Has a working demo that opens on this page */
  demo?: boolean;
  /** Extra screenshots, shown only in the marquee */
  gallery?: Shot[];
  /** For a photo by someone else in the screenshots. Its licence may require this to stay visible. */
  credit?: { photo: string; url: string; author: string; licence: string; licenceUrl: string; changes: string };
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
      statement: "I took features from requirements to release.",
      areas: [
        "AI document parser",
        "MCP tools for staff",
        "Resident portal redesign",
        "Compliance rules",
        "Everfur and Google Maps",
        "Cross-browser tests",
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
    slug: "hjc-helmets",
    title: "HJC Helmets",
    category: "Concept",
    description:
      "Concept helmet store, not affiliated with HJC, on a custom WordPress and WooCommerce theme. It has 102 helmets, filters that stay in view, and search that understands colors, sizes and small typos.",
    repoUrl: "https://github.com/Cyv0712/hjc-helmets",
    tech: ["WordPress", "WooCommerce", "PHP", "JavaScript", "CSS", "GSAP"],
    aiTools: ["Claude"],
    image: shot("hjc-helmets-home.webp", 1440),
    imagePosition: "center",
    gallery: [
      shot("hjc-helmets-store.webp", 1440),
      shot("hjc-helmets-helmet.webp", 1440),
      shot("hjc-helmets-search.webp", 1440),
    ],
    credit: {
      photo: "Fabio Quartararo, MotoGP Austria 2026",
      url: "https://commons.wikimedia.org/wiki/File:MotoGP_2026_Austria_Nr._20_Quartararo_%282%29.jpg",
      author: "Lukas Raich",
      licence: "CC BY-SA 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      changes: "cropped and darkened",
    },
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
