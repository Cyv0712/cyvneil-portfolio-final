/**
 * Builds particle targets from what is actually on screen, so particles land
 * exactly on the DOM heading and photo. Coordinates are CSS pixels with the
 * origin at the centre of the canvas and y pointing up.
 */
export interface Shape {
  positions: Float32Array;
  colors: Float32Array;
  pointSize: number;
  /** Element the shape scrolls with. Without one it stays put on screen. */
  anchor?: HTMLElement;
  /** Swings around this point so 3D forms read as 3D. */
  center?: [number, number];
  /** Wraps around as the reel (x) or the tech stack (z) moves. */
  flow?: "x" | "z";
  wave?: boolean;
}

/** Sampled pixels: where each one is on the canvas, and its colour from 0 to 255. */
interface Pixels {
  length: number;
  at: Float64Array;
  rgb: Float64Array;
}

/** The part of the canvas that gets drawn on, in whole pixels. */
interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}

const LAGOON = [79, 224, 198];
const MANGO = [255, 179, 71];

/** Seeded (mulberry32), so a rebuild after a resize keeps each particle's place in the cloud. */
function seeded(seed = 7) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Gives every index its own slot, with neighbours landing far apart, so the first
 * part of a buffer is an even share of the whole. The step is a prime no count divides by.
 */
export const spread = (count: number) => (i: number) => (i * 7919) % count;

/** The whole-pixel box around some rectangles, kept on the canvas. */
function around(rects: DOMRect[], origin: DOMRect, margin: number, width: number, height: number): Area {
  const clampTo = (v: number, most: number) => Math.min(most, Math.max(0, v));
  const left = clampTo(Math.floor(Math.min(...rects.map((r) => r.left)) - origin.left - margin), width - 1);
  const top = clampTo(Math.floor(Math.min(...rects.map((r) => r.top)) - origin.top - margin), height - 1);
  const right = clampTo(Math.ceil(Math.max(...rects.map((r) => r.right)) - origin.left + margin), width);
  const bottom = clampTo(Math.ceil(Math.max(...rects.map((r) => r.bottom)) - origin.top + margin), height);
  return { left, top, width: Math.max(1, right - left), height: Math.max(1, bottom - top) };
}

function context(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas.getContext("2d", { willReadFrequently: true })!;
}

/** Opaque pixels on a grid sized so that roughly `count` of them are returned. Only `area` is read. */
function sample(ctx: CanvasRenderingContext2D, area: Area, count: number, dither = false) {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(area.left, area.top, area.width, area.height);
  let opaque = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) opaque++;
  const step = Math.max(1, Math.sqrt(opaque / count));
  const most = Math.ceil(area.width / step + 1) * Math.ceil(area.height / step + 1);
  const pixels: Pixels = { length: 0, at: new Float64Array(most * 2), rgb: new Float64Array(most * 3) };
  const random = seeded(11);
  // The grid covers the whole screen, so what lands on it doesn't depend on the area.
  for (let y = 0; y < height; y += step) {
    const row = Math.floor(y) - area.top;
    const inRows = row >= 0 && row < area.height;
    if (!inRows && !dither) continue;
    for (let x = 0; x < width; x += step) {
      // Dithering turns a soft alpha edge into thinning particles instead of a hard cut.
      const least = dither ? random() * 255 : 128;
      const column = Math.floor(x) - area.left;
      if (!inRows || column < 0 || column >= area.width) continue;
      const i = (row * area.width + column) * 4;
      if (data[i + 3] <= least) continue;
      const n = pixels.length++;
      pixels.at[n * 2] = x;
      pixels.at[n * 2 + 1] = y;
      for (let k = 0; k < 3; k++) pixels.rgb[n * 3 + k] = data[i + k];
    }
  }
  return { pixels, step };
}

/** Exactly `count` particles, repeating or thinning the sampled pixels. */
function fill(pixels: Pixels, count: number, width: number, height: number, pointSize: number): Shape {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const { length, at, rgb } = pixels;
  // Shuffled so each particle travels to an unrelated spot, which reads as a swarm.
  const random = seeded();
  const order = Uint32Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const other = order[j];
    order[j] = order[i];
    order[i] = other;
  }
  for (let i = 0; i < count && length; i++) {
    const p = order[i % length];
    positions[i * 3] = at[p * 2] - width / 2;
    positions[i * 3 + 1] = height / 2 - at[p * 2 + 1];
    for (let k = 0; k < 3; k++) colors[i * 3 + k] = rgb[p * 3 + k] / 255;
  }
  return { positions, colors, pointSize };
}

export function textShape(lines: HTMLElement[], origin: DOMRect, width: number, height: number, count: number) {
  // Letters can reach past their tightly set lines, so leave room around them.
  const margin = Math.max(...lines.map((line) => parseFloat(getComputedStyle(line).fontSize))) * 0.5;
  const area = around(lines.map((line) => line.getBoundingClientRect()), origin, margin, width, height);
  const ctx = context(width, height);
  for (const line of lines) {
    const style = getComputedStyle(line);
    const rect = line.getBoundingClientRect();
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    ctx.fillStyle = "#fff";
    const text = line.textContent ?? "";
    const metrics = ctx.measureText(text);
    const ascent = metrics.fontBoundingBoxAscent;
    const box = ascent + metrics.fontBoundingBoxDescent;
    const baseline = rect.top - origin.top + (rect.height - box) / 2 + ascent;
    ctx.fillText(text, rect.left - origin.left, baseline);
  }
  const { pixels, step } = sample(ctx, area, count);
  // Lagoon on the left running into mango on the right.
  let right = 1;
  for (let i = 0; i < pixels.length; i++) right = Math.max(right, pixels.at[i * 2]);
  for (let i = 0; i < pixels.length; i++) {
    const t = pixels.at[i * 2] / right;
    for (let k = 0; k < 3; k++) pixels.rgb[i * 3 + k] = LAGOON[k] + (MANGO[k] - LAGOON[k]) * t;
  }
  return fill(pixels, count, width, height, Math.min(3.8, Math.max(1.8, step * 0.85)));
}

/** Mirrors the photo's CSS: object-contain, object-bottom, faded out at the foot. */
export function photoShape(img: HTMLImageElement, origin: DOMRect, width: number, height: number, count: number) {
  const rect = img.getBoundingClientRect();
  const area = around([rect], origin, 1, width, height);
  const ctx = context(width, height);
  const scale = Math.min(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const x = rect.left - origin.left + (rect.width - w) / 2;
  const y = rect.top - origin.top + rect.height - h;
  ctx.drawImage(img, x, y, w, h);
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, y, 0, y + h);
  fade.addColorStop(0.75, "#000");
  fade.addColorStop(1, "transparent");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  const { pixels, step } = sample(ctx, area, count, true);
  // Lift the darks so the black gown still shows against the dark background.
  const lift = [34, 40, 62];
  for (let i = 0; i < pixels.length * 3; i++) pixels.rgb[i] = pixels.rgb[i] * 0.85 + lift[i % 3];
  return fill(pixels, count, width, height, step * 1.25);
}

type Point = [number, number, number];

const mixColor = (t: number) => LAGOON.map((c, i) => (c + (MANGO[i] - c) * Math.min(1, Math.max(0, t))) / 255);

/** A shape from a function that places one particle at a time. */
function generate(count: number, pointSize: number, place: (random: () => number) => [Point, number[]]): Shape {
  const random = seeded(23);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [position, color] = place(random);
    positions.set(position, i * 3);
    colors.set(color, i * 3);
  }
  return { positions, colors, pointSize };
}

/* One form per service, each drawn in a unit space of roughly -1..1. */
const forms: Record<string, (r: () => number) => Point> = {
  // Full stack: three layers.
  layers: (r) => {
    const layer = Math.floor(r() * 3) - 1;
    const line = Math.floor(r() * 9) / 4 - 1;
    const t = r() * 2 - 1;
    const [x, z] = r() < 0.5 ? [line, t] : [t, line];
    return [x * 0.85, layer * 0.62, z * 0.85];
  },
  // Frontend: a browser window laid out in blocks.
  window: (r) => {
    const blocks = [
      [-1.15, 0.55, 2.3, 0.25],
      [-1.15, -0.8, 0.6, 1.2],
      [-0.4, -0.05, 1.55, 0.45],
      [-0.4, -0.8, 0.7, 0.6],
      [0.45, -0.8, 0.7, 0.6],
    ];
    const [x, y, w, h] = blocks[Math.floor(r() * blocks.length)];
    const depth = r() < 0.5 ? 0.12 : -0.12;
    if (r() < 0.3) return [x + r() * w, y + r() * h, depth];
    return r() < w / (w + h)
      ? [x + r() * w, y + (r() < 0.5 ? 0 : h), depth]
      : [x + (r() < 0.5 ? 0 : w), y + r() * h, depth];
  },
  // Backend: database platters.
  database: (r) => {
    const disc = Math.floor(r() * 3) - 1;
    const a = r() * Math.PI * 2;
    const rim = r() < 0.75;
    const radius = rim ? 0.85 : Math.sqrt(r()) * 0.85;
    return [Math.cos(a) * radius, disc * 0.62 + (rim ? (r() - 0.5) * 0.36 : 0.18), Math.sin(a) * radius];
  },
  // DevOps: the delivery loop.
  loop: (r) => {
    const t = r() * Math.PI * 2;
    const d = 1 + Math.sin(t) ** 2;
    const a = r() * Math.PI * 2;
    const tube = 0.11;
    return [
      (1.35 * Math.cos(t)) / d + Math.cos(a) * tube,
      (1.35 * Math.sin(t) * Math.cos(t)) / d + Math.sin(a) * tube,
      Math.sin(t) * 0.35 + Math.sin(a) * tube,
    ];
  },
  // Integrations: a hub wired to its services.
  network: (r) => {
    const nodes: Point[] = [
      [1, 0.65, 0.2], [-1.05, 0.5, -0.3], [0.85, -0.75, -0.35],
      [-0.75, -0.75, 0.4], [0.05, 1.05, -0.2], [0.1, -0.2, 1],
    ];
    const node = nodes[Math.floor(r() * nodes.length)];
    const kind = r();
    if (kind < 0.25) {
      const t = r();
      return [node[0] * t, node[1] * t, node[2] * t];
    }
    const [at, radius]: [Point, number] = kind < 0.6 ? [[0, 0, 0], 0.36] : [node, 0.17];
    const u = r() * 2 - 1;
    const a = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u) * radius;
    return [at[0] + Math.cos(a) * s, at[1] + u * radius, at[2] + Math.sin(a) * s];
  },
};

export function formShape(name: string, width: number, height: number, count: number): Shape {
  // Beside the text on wide screens, above it on narrow ones.
  const wide = width >= 768;
  const center: [number, number] = wide ? [width * 0.25, 0] : [0, height * 0.27];
  const radius = wide ? Math.min(width * 0.16, height * 0.3) : Math.min(width * 0.31, height * 0.145);
  const tilt = 0.38;
  const shape = generate(count, 2.8, (random) => {
    const [x, y, z] = forms[name](random);
    const ty = y * Math.cos(tilt) - z * Math.sin(tilt);
    const tz = y * Math.sin(tilt) + z * Math.cos(tilt);
    return [
      [center[0] + x * radius, center[1] + ty * radius, tz * radius],
      mixColor(x * 0.45 + 0.5),
    ];
  });
  return { ...shape, center };
}

/** Floor and ceiling grid that streams past under the project reel. */
export function gridShape(width: number, height: number, count: number): Shape {
  const shape = generate(count, 2, (r) => {
    const y = (r() < 0.65 ? -0.52 : 0.56) * height;
    const along = r() < 0.5;
    const x = along ? (r() * 2 - 1) * width : (Math.floor(r() * 25) / 12 - 1) * width;
    const z = along ? -Math.floor(r() * 12) * 220 : -r() * 2640;
    return [[x, y, z], mixColor((x / width) * 0.5 + 0.5)];
  });
  return { ...shape, flow: "x" };
}

/** A tunnel to fly through. */
export function warpShape(width: number, height: number, count: number): Shape {
  const inner = Math.min(width, height) * 0.45;
  const shape = generate(count, 3.6, (r) => {
    const a = r() * Math.PI * 2;
    const radius = inner + r() ** 2 * Math.max(width, height);
    return [[Math.cos(a) * radius, Math.sin(a) * radius, r() * 3000 - 2600], mixColor(r())];
  });
  return { ...shape, flow: "z" };
}

/** A rolling sea under the testimonial. */
export function waveShape(width: number, height: number, count: number): Shape {
  const columns = Math.round(Math.sqrt(count * 2.4));
  const rows = Math.floor(count / columns);
  const slot = spread(count);
  let n = 0;
  const shape = generate(count, 2.2, () => {
    const i = slot(n++);
    const x = ((i % columns) / columns - 0.5) * width * 2.4;
    const z = -((Math.floor(i / columns) % rows) / rows) * 2200 + 200;
    return [[x, -height * 0.47, z], mixColor((x / width) * 0.6 + 0.5)];
  });
  return { ...shape, wave: true };
}
