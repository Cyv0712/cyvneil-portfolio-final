import barangayTalambanPreview from "../assets/project-previews/barangay-talamban-case-management-system.svg";
import farmDeskPreview from "../assets/project-previews/farm-desk.svg";
import farmJournalPreview from "../assets/project-previews/farmjournal-web-app.svg";
import jettLauDoneDealPreview from "../assets/project-previews/jett-lau-done-deal.webp";
import katinginBikesHome from "../assets/project-previews/katingin-bikes-home.webp";
import katinginBikesInventory from "../assets/project-previews/katingin-bikes-inventory.webp";
import katinginBikesDetail from "../assets/project-previews/katingin-bikes-detail.webp";
import katinginBikesFinancing from "../assets/project-previews/katingin-bikes-financing.webp";
import katinginBikesAdmin from "../assets/project-previews/katingin-bikes-admin.webp";
import f15Preview from "../assets/project-previews/f15-showcase.webp";
import barkBuildingsPreview from "../assets/project-previews/bark-buildings.webp";
import barkBuildingsSignIn from "../assets/project-previews/bark-buildings-sign-in.webp";
import barkBuildingsPets from "../assets/project-previews/bark-buildings-pets.webp";

export interface Project {
  slug: string;
  title: string;
  category: string;
  description: string;
  /** Left out when the site is no longer online */
  liveUrl?: string;
  repoUrl?: string;
  tech: string[];
  image: string;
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
  gallery?: string[];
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
    image: barkBuildingsPreview,
    gallery: [barkBuildingsPets, barkBuildingsSignIn],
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
    image: katinginBikesHome,
    imagePosition: "center",
    demo: true,
    result: "₱23.2M in sales value influenced",
    gallery: [katinginBikesInventory, katinginBikesDetail, katinginBikesFinancing, katinginBikesAdmin],
  },
  {
    slug: "f15-showcase",
    title: "F-15E Strike Eagle",
    category: "3D Showcase",
    description:
      "Scroll-driven 3D showcase of the F-15E fighter jet: airframe, performance figures, weapon loadouts, and launch and flare sequences.",
    liveUrl: "https://f15-showcase.vercel.app",
    tech: ["React", "Three.js", "React Three Fiber", "Tailwind CSS", "Motion", "Vite"],
    image: f15Preview,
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
    image: jettLauDoneDealPreview,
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
    image: barangayTalambanPreview,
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
    image: farmDeskPreview,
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
    image: farmJournalPreview,
  },
];
