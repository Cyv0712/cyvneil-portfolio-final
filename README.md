# Cyvneil Enriquez: Developer Portfolio

My portfolio site, live at [cyvneilenriquez.cloud](https://www.cyvneilenriquez.cloud).

The page is one long scroll over a particle scene. The particles write my name, draw a small booking system, form my portrait and trace the shapes behind each section.

## What's on it

- **Opening:** a loader made of spinning hoops that turns into the particles and bursts into the name.
- **Projects:** client, team, thesis and concept work, with screenshots you can step through.
- **Try it here:** a small working copy of the Katingin Bikes inventory, with search, filters and an inquiry form. It runs on made-up bikes and sends nothing.
- **Results:** figures from the Katingin Bikes dashboard, with a note on how they are counted.
- **Follow a click:** what happens, step by step, when a buyer asks about a bike.
- **Experience, tools, a client review and contact details,** plus a resume to download.

## Slow connections and weak devices

- The styles are built into the HTML, and the particle scene downloads alongside the page.
- Phones and low-power devices get fewer particles. If frames keep dropping, the canvas lowers its quality until they stop.
- With reduced motion turned on, on very short screens or without WebGL 2, it is a plain page with no particle scene to download.
- If the particles fail to load or the graphics context is lost, the headings show as normal text.

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4, three.js, GSAP with ScrollTrigger, and Lenis. Hosted on Vercel.

## Run it locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/Cyv0712/cyvneil-portfolio-final.git
cd cyvneil-portfolio-final
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run lint` | Checks the types |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site |

## Where things are

| Folder | What's in it |
|---|---|
| `src/data` | The words, projects, results and links |
| `src/sections` | One file for each part of the page |
| `src/three` | The particle scene and its shapes |
| `src/lib` | Scrolling, the loader and device checks |
| `src/demo` | The Katingin Bikes demo |

Tool logos are from [Devicon](https://devicon.dev) (MIT).
