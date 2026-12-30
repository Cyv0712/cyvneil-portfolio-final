import { useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { shot } from "../data/shots";

const after = shot("katingin-bikes-inventory.webp", 1600);

const POSTS = [
  { x: 60, y: 50, tilt: -5, color: "#7d86a3" },
  { x: 560, y: 20, tilt: 3, color: "#8f8a99" },
  { x: 1080, y: 60, tilt: -2, color: "#7a92a0" },
  { x: 250, y: 440, tilt: 4, color: "#93897c" },
  { x: 800, y: 450, tilt: -4, color: "#7d86a3" },
];
const QUESTIONS = [
  { x: 330, y: 330, text: "Is this still available?" },
  { x: 900, y: 370, text: "Which units do you have?" },
  { x: 640, y: 760, text: "Can you send me the list?" },
];

/** Drawn, and labelled as such: there is no screenshot of the shop's old posts. */
function OldPosts() {
  return (
    <svg viewBox="0 0 1600 866" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
      <rect width="1600" height="866" fill="#1b2032" />
      {POSTS.map((post) => (
        <g key={`${post.x}-${post.y}`} transform={`translate(${post.x} ${post.y}) rotate(${post.tilt})`}>
          <rect width="430" height="370" rx="14" fill="#d9d8d3" />
          <circle cx="44" cy="44" r="22" fill="#a9a9ae" />
          <rect x="80" y="26" width="150" height="14" rx="7" fill="#a9a9ae" />
          <rect x="80" y="50" width="90" height="10" rx="5" fill="#c0bfbd" />
          <rect x="22" y="86" width="386" height="210" fill={post.color} />
          <g stroke="#e9e7e1" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="135" cy="225" r="38" />
            <circle cx="298" cy="225" r="38" />
            <path d="M135 225 L182 188 L232 226 M298 225 L262 150 L240 146 M172 180 L258 166" />
          </g>
          <rect x="22" y="314" width="300" height="13" rx="6" fill="#b4b3b1" />
          <rect x="22" y="338" width="210" height="13" rx="6" fill="#c0bfbd" />
        </g>
      ))}
      {QUESTIONS.map((question) => (
        <g key={question.text} transform={`translate(${question.x} ${question.y})`}>
          <rect width="420" height="76" rx="38" fill="#3f6fd8" />
          <text x="210" y="49" textAnchor="middle" fill="#fff" fontSize="32" fontWeight="600">
            {question.text}
          </text>
        </g>
      ))}
    </svg>
  );
}

const TAG = "pointer-events-none absolute top-3 rounded bg-abyss/90 px-2.5 py-1 text-sm font-semibold";

export default function BeforeAfter() {
  const [split, setSplit] = useState(50);

  return (
    <figure className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg md:aspect-[1600/866]">
        <OldPosts />
        <img
          src={after.src}
          srcSet={after.srcSet}
          // Cropped to a squarer frame on phones, so it is drawn wider than the screen there.
          sizes="(min-width: 768px) 90vw, 125vw"
          alt="The Katingin Bikes inventory page, with filters and a grid of bikes showing price, year and mileage"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: `inset(0 0 0 ${split}%)` }}
        />
        <span className={`${TAG} left-3`} style={{ opacity: split >= 45 ? 1 : 0 }}>
          Before (illustration)
        </span>
        <span className={`${TAG} right-3`} style={{ opacity: split < 85 ? 1 : 0 }}>
          After
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label="Compare before and after"
          aria-valuetext={`${split}% before, ${100 - split}% after`}
          className="peer absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-mango outline-lagoon peer-focus-visible:outline-3"
          style={{ left: `${split}%` }}
        >
          <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-mango text-abyss">
            <MoveHorizontal className="size-6" />
          </span>
        </div>
      </div>
      <figcaption className="max-w-3xl text-bone/70">
        Drag to compare. The shop used to dig through old posts and send bikes to buyers one by one. Now it sends one link.
      </figcaption>
    </figure>
  );
}
