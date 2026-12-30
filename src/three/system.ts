import { BufferAttribute, BufferGeometry, type IUniform, Points, ShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import { stage } from "../lib/scroll";
import { spread } from "./shapes";

type Point = [number, number, number];
type Color = [number, number, number];
type Random = () => number;

const LAGOON: Color = [0.31, 0.878, 0.776];
const MANGO: Color = [1, 0.702, 0.278];
const BONE: Color = [0.929, 0.922, 0.894];
const BLUE: Color = [0.4, 0.68, 0.98];
const RED: Color = [1, 0.42, 0.34];

/** Somewhere on the outline of a rectangle, given by its middle and its size. */
function outline(r: Random, x: number, y: number, w: number, h: number): [number, number] {
  const side = r() < 0.5 ? -0.5 : 0.5;
  return r() < w / (w + h) ? [x + (r() - 0.5) * w, y + side * h] : [x + side * w, y + (r() - 0.5) * h];
}
const inside = (r: Random, x: number, y: number, w: number, h: number): [number, number] => [
  x + (r() - 0.5) * w,
  y + (r() - 0.5) * h,
];

/** Tips a shape towards the viewer, so its top shows. */
const tip = ([x, y, z]: Point, angle: number): Point => [
  x,
  y * Math.cos(angle) - z * Math.sin(angle),
  y * Math.sin(angle) + z * Math.cos(angle),
];

/** A slab's edges, with a light dusting on its faces. */
function slab(r: Random, y: number, w: number, h: number, d: number): Point {
  if (r() < 0.62) {
    const [x, z] = outline(r, 0, 0, w, d);
    if (r() < 0.8) return [x, y + (r() < 0.5 ? -h / 2 : h / 2), z];
    return [(r() < 0.5 ? -w : w) / 2, y + (r() - 0.5) * h, (r() < 0.5 ? -d : d) / 2];
  }
  if (r() < 0.45) return [(r() - 0.5) * w, y + h / 2, (r() - 0.5) * d];
  return [(r() - 0.5) * w, y + (r() - 0.5) * h, d / 2];
}

/** What each part of the system looks like, in a space of -1..1. The order matches SystemDiagram. */
const shapes: ((r: Random) => [Point, Color])[] = [
  // Backend: a rack of three servers with status lights.
  (r) => {
    const row = (Math.floor(r() * 3) - 1) * 0.6;
    if (r() < 0.2) {
      const light = Math.floor(r() * 3);
      const a = r() * Math.PI * 2;
      const at: Point = [-0.66 + light * 0.17 + Math.cos(a) * 0.045 * r(), row + Math.sin(a) * 0.045 * r(), 0.47];
      return [tip(at, 0.3), light === 2 ? MANGO : LAGOON];
    }
    if (r() < 0.14) return [tip([0.1 + r() * 0.62, row + (r() < 0.5 ? 0.07 : -0.07), 0.46], 0.3), BONE];
    return [tip(slab(r, row, 1.75, 0.44, 0.9), 0.3), BONE];
  },
  // Frontend: a browser window with a page in it.
  (r) => {
    const z = r() < 0.7 ? 0.05 : -0.05;
    const pick = r();
    if (pick < 0.36) return [[...outline(r, 0, 0, 1.96, 1.5), z], LAGOON];
    if (pick < 0.44) return [[...outline(r, 0, 0.47, 1.96, 0.001), z], LAGOON];
    if (pick < 0.52) {
      const a = r() * Math.PI * 2;
      const dot = Math.floor(r() * 3);
      return [[-0.83 + dot * 0.16 + Math.cos(a) * 0.05 * r(), 0.61 + Math.sin(a) * 0.05 * r(), 0.05], dot === 1 ? MANGO : BONE];
    }
    if (pick < 0.66) return [[...inside(r, -0.52, -0.16, 0.66, 0.86), 0.05], LAGOON];
    if (pick < 0.86) return [[...inside(r, 0.38, 0.2 - Math.floor(r() * 3) * 0.19, 0.84, 0.055), 0.05], BONE];
    return [[...inside(r, 0.22, -0.46, 0.52, 0.2), 0.08], MANGO];
  },
  // Redis: its stack of square tiles, seen from a corner.
  (r) => {
    const [x, y, z] = slab(r, (Math.floor(r() * 3) - 1) * 0.52, 1.3, 0.24, 1.3);
    const c = Math.SQRT1_2;
    return [tip([(x - z) * c, y, (x + z) * c], 0.52), RED];
  },
  // Database: a cylinder of platters.
  (r) => {
    const a = r() * Math.PI * 2;
    const disc = Math.floor(r() * 3) - 1;
    const pick = r();
    const y = disc * 0.56;
    if (pick < 0.5) return [tip([Math.cos(a) * 0.8, y + (r() < 0.5 ? 0.21 : -0.21), Math.sin(a) * 0.8], 0.42), BLUE];
    if (pick < 0.82) return [tip([Math.cos(a) * 0.8, y + (r() - 0.5) * 0.42, Math.sin(a) * 0.8], 0.42), BLUE];
    const radius = Math.sqrt(r()) * 0.8;
    return [tip([Math.cos(a) * radius, y + 0.21, Math.sin(a) * radius], 0.42), BLUE];
  },
  // Google Calendar: a page with rings, a header and one day picked out.
  (r) => {
    const z = r() < 0.75 ? 0.05 : -0.05;
    const pick = r();
    if (pick < 0.32) return [[...outline(r, 0, -0.08, 1.6, 1.64), z], BONE];
    if (pick < 0.52) return [[...inside(r, 0, 0.55, 1.56, 0.36), 0.05], BLUE];
    if (pick < 0.59) return [[(r() < 0.5 ? -0.42 : 0.42) + (r() - 0.5) * 0.05, 0.68 + r() * 0.3, 0.08], BONE];
    if (pick < 0.72) return [[...inside(r, 0.17, -0.28, 0.27, 0.25), 0.08], MANGO];
    const day: [number, number] = [-0.51 + Math.floor(r() * 4) * 0.34, 0.08 - Math.floor(r() * 3) * 0.36];
    return [[...inside(r, day[0], day[1], 0.13, 0.12), 0.05], BONE];
  },
];
const NODES = shapes.length;
/** The backend is node 0, and every other node has one line to it. */
const LINKS = NODES - 1;
const STAR = 99;
/** Pixels between a line and the icon or label it leads to. */
const GAP = 9;
/** Room for the widest message under an icon, in pixels. */
const MESSAGE = 180;

const vertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute vec4 aRand;
  // Which node or line this belongs to, and how far along the line it is.
  attribute vec2 aPart;
  uniform float uIntro, uMix, uTime, uDist, uDpr, uGrain, uSize;
  uniform vec2 uViewport, uPointer, uLean;
  // Middle of the node, and how busy it is.
  uniform vec3 uNodes[${NODES}];
  // How far out from the backend the message is, which way it is going, and whether it is a reply.
  uniform vec3 uLinks[${LINKS}];
  // Where each line starts beside the backend, and where it ends beside the other node.
  uniform vec4 uEnds[${LINKS}];
  varying vec3 vColor;
  varying float vAlpha;

  mat2 turn(float a) {
    return mat2(cos(a), sin(a), -sin(a), cos(a));
  }

  void main() {
    vec3 lagoon = vec3(0.31, 0.878, 0.776);
    vec3 mango = vec3(1.0, 0.702, 0.278);
    vec3 bone = vec3(0.929, 0.922, 0.894);
    vec3 hub = vec3(uNodes[0].xy, 0.0);
    vec3 p;
    float size;
    // Bigger icons need bigger dots to look as solid.
    float grain = clamp(uSize / 55.0, 1.0, 1.6);

    if (aPart.x < ${NODES}.0 - 0.5) {
      vec3 node = uNodes[int(aPart.x + 0.5)];
      p = position * uSize * (1.0 + 0.08 * node.z);
      p.xz = turn(sin(uTime * 0.6 + aPart.x * 1.7) * 0.24 + uLean.x * 0.3) * p.xz;
      p.yz = turn(uLean.y * 0.2) * p.yz;
      // Nearly flat, or the ones far from the middle would lean with the camera's perspective.
      p.z *= 0.2;
      p.xy += node.xy;
      vColor = mix(aColor, bone, node.z * 0.35 * aRand.z);
      vAlpha = mix(0.6, 0.95, aRand.z) * mix(0.88, 1.3, node.z);
      size = mix(1.4, 2.2, aRand.z) * grain * (1.0 + 0.25 * node.z);
    } else if (aPart.x < ${STAR}.0 - 0.5) {
      int k = int(aPart.x + 0.5) - ${NODES};
      vec2 a = uEnds[k].xy;
      vec2 b = uEnds[k].zw;
      float span = max(length(b - a), 1.0);
      vec2 along = (b - a) / span;
      vec3 link = uLinks[k];
      float behind = (link.x - aPart.y) * link.y;
      float lit = abs(link.y) * (behind > 0.0 ? exp(-behind * 7.0) : exp(behind * 60.0));
      float bend = sin(aPart.y * 3.14159265) * span * 0.08;
      p = vec3(mix(a, b, aPart.y) + vec2(-along.y, along.x) * (bend + (aRand.y - 0.5) * (2.0 + 7.0 * lit * grain)), 0.0);
      vColor = mix(bone, mix(lagoon, mango, link.z), clamp(lit * 1.6, 0.0, 1.0));
      vAlpha = 0.4 + lit;
      size = (1.4 + lit * 2.6) * grain;
    } else {
      p = vec3((aRand.xy - 0.5) * uViewport * 1.7, -aRand.z * uDist * 0.6);
      p.xy -= uLean * 26.0 * aRand.z;
      vColor = bone;
      vAlpha = (0.55 + 0.35 * sin(uTime * (0.6 + aRand.z) + aRand.x * 40.0));
      size = mix(1.6, 3.8, pow(aRand.w, 4.0));
    }

    // Scrolling draws everything into the backend, out of the portrait's way.
    float gone = clamp((uMix - 0.03 - aRand.y * 0.1) / 0.24, 0.0, 1.0);
    gone *= gone;
    p = mix(p, hub, gone);
    vAlpha *= 1.0 - gone;

    // Thrown out by the same burst as the name.
    float i = clamp((uIntro - aRand.y * 0.2) / 0.8, 0.0, 1.0);
    i = 1.0 - pow(1.0 - i, 3.0);
    float blast = sin(i * 3.14159265);
    float way = aRand.x * 6.2831853 - i * 1.6;
    p = p * i;
    p.xy += vec2(cos(way), sin(way)) * blast * sqrt(aRand.z) * uViewport * 0.36;
    vAlpha *= smoothstep(0.0, 0.08, i);

    // Only a nudge from the mouse: the icons are small enough to lose their shape.
    vec2 away = p.xy - uPointer;
    p.xy += normalize(away + 0.001) * (1.0 - smoothstep(0.0, 60.0, length(away))) * 7.0 * i;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(size * uGrain * uDpr * uDist / max(-mv.z, 1.0), 7.0 * uDpr);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, uOpacity * min(vAlpha, 1.0) * smoothstep(0.5, 0.25, d));
  }
`;

/** The system beside the name, passing one request around. SystemDiagram lays it out and tells the story. */
export function createSystem(count: number, shared: Record<string, IUniform>) {
  const position = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const part = new Float32Array(count * 2);
  const rand = new Float32Array(count * 4);
  const stars = Math.round(count * 0.04);
  const lines = Math.round(count * 0.14);
  // Spread through the buffer, so drawing only the first part of it thins everything evenly.
  const slot = spread(count);
  for (let i = 0; i < count; i++) {
    const at = slot(i);
    if (i < stars) {
      part[at * 2] = STAR;
    } else if (i < stars + lines) {
      part.set([NODES + (i % LINKS), Math.random()], at * 2);
    } else {
      const node = i % NODES;
      const [place, tint] = shapes[node](Math.random);
      position.set(place, at * 3);
      color.set(tint, at * 3);
      part[at * 2] = node;
    }
  }
  const geometry = new BufferGeometry();
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 4; k++) rand[slot(i) * 4 + k] = Math.random();
  }
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("aColor", new BufferAttribute(color, 3));
  geometry.setAttribute("aPart", new BufferAttribute(part, 2));
  geometry.setAttribute("aRand", new BufferAttribute(rand, 4));

  const vectors = (length: number) => Array.from({ length }, () => new Vector3());
  const own = {
    uSize: { value: 1 },
    uLean: { value: new Vector2() },
    uNodes: { value: vectors(NODES) },
    uLinks: { value: vectors(LINKS) },
    uEnds: { value: Array.from({ length: LINKS }, () => new Vector4()) },
  };
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    uniforms: { ...shared, ...own },
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  // Behind the name.
  points.renderOrder = -1;
  const lean = new Vector2();

  return {
    points,
    /** Puts each icon in the box the page has laid out for it. `floors` is where the labels under each one end. */
    place(boxes: DOMRect[], floors: number[], width: number, height: number) {
      const middles = boxes.map((box) => [box.left + box.width / 2, box.top + box.height / 2]);
      const half = boxes[0].width / 2;
      own.uSize.value = half;
      middles.forEach(([x, y], i) => {
        own.uNodes.value[i].x = x - width / 2;
        own.uNodes.value[i].y = height / 2 - y;
      });
      // The point where a line from one node to another is clear of the first one's icon and labels.
      const leave = (from: number, to: number) => {
        const [x, y] = middles[from];
        const dx = middles[to][0] - x;
        const dy = middles[to][1] - y;
        const down = dy > 0 ? floors[from] - y : half;
        let side = (half + GAP) / Math.abs(dx);
        // Leaving at the height of the labels, it has to clear the message, which can be wider than the icon.
        if (dy * side > half) side = (Math.max(half, MESSAGE / 2) + GAP) / Math.abs(dx);
        const share = Math.min(side, (down + GAP) / Math.abs(dy));
        return [x + dx * share - width / 2, height / 2 - y - dy * share] as const;
      };
      own.uEnds.value.forEach((ends, i) => ends.set(...leave(0, i + 1), ...leave(i + 1, 0)));
    },
    /** `pointer` is in pixels from the centre, and far away until the mouse first moves. */
    update(pointer: Vector2, width: number, height: number) {
      if (Math.abs(pointer.x) > width) lean.set(0, 0);
      else lean.set(pointer.x / width, pointer.y / height).multiplyScalar(2);
      own.uLean.value.lerp(lean, 0.04);
      own.uNodes.value.forEach((node, i) => (node.z = stage.busy[i]));
      own.uLinks.value.forEach((link, i) => {
        const { head, way, reply } = stage.lines[i];
        link.set(head, way, reply);
      });
    },
    /** Draws only this share of the particles. */
    thin(share: number) {
      geometry.setDrawRange(0, Math.round(count * share));
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
