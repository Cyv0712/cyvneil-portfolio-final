import {
  BufferAttribute,
  BufferGeometry,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { gsap, ScrollTrigger, stage } from "../lib/scroll";
import { formShape, gridShape, photoShape, textShape, warpShape, waveShape, type Shape } from "./shapes";

const FOV = 45;
/** How bright the cloud is behind each kind of section. */
const ALPHA: Record<string, number> = { grid: 0.4, warp: 0.85, wave: 0.3 };

const vertexShader = /* glsl */ `
  attribute vec3 aPosB;
  attribute vec3 aColA;
  attribute vec3 aColB;
  attribute vec4 aRand;
  uniform float uMix, uIntro, uTime, uDist, uSizeA, uSizeB, uDpr, uBurst, uReel, uWarp;
  uniform vec2 uViewport, uPointer;
  // Per shape: x = scroll offset, y = swings, z = flows (1 x, 2 z), w = waves
  uniform vec4 uPoseA, uPoseB;
  uniform vec2 uCenterA, uCenterB;
  varying vec3 vColor;

  vec3 pose(vec3 p, vec4 how, vec2 center) {
    if (how.y > 0.5) {
      float a = sin(uTime * 0.45) * 0.75;
      vec2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * vec2(p.x - center.x, p.z);
      p.x = center.x + r.x;
      p.z = r.y;
    }
    if (how.z > 1.5) {
      p.z = mod(p.z + uWarp + uTime * 40.0 + 2600.0, 3000.0) - 2600.0;
    } else if (how.z > 0.5) {
      p.x = mod(p.x - uReel - uTime * 12.0 + uViewport.x, uViewport.x * 2.0) - uViewport.x;
    }
    if (how.w > 0.5) {
      p.y += sin(p.x * 0.008 + uTime) * 38.0 + cos(p.z * 0.007 + uTime * 0.7) * 30.0;
    }
    p.y -= how.x;
    return p;
  }

  void main() {
    // Each particle leaves and arrives at its own moment.
    float m = smoothstep(0.0, 1.0, clamp((uMix - aRand.x * 0.35) / 0.65, 0.0, 1.0));
    vec3 p = mix(pose(position, uPoseA, uCenterA), pose(aPosB, uPoseB, uCenterB), m);

    // Mid-flight the cloud bursts past the camera.
    float burst = sin(m * 3.14159265) * uBurst;
    p.xy += (aRand.yz - 0.5) * burst * uViewport * 0.9;
    p.z += burst * aRand.w * uDist * 0.8;

    float i = clamp((uIntro - aRand.y * 0.4) / 0.6, 0.0, 1.0);
    i = 1.0 - pow(1.0 - i, 3.0);
    // Starts as a loose, blurred version of the shape rather than a screen of dots.
    vec3 from = p + vec3((aRand.zw - 0.5) * 260.0, (aRand.x - 0.5) * 360.0);
    p = mix(from, p, i);

    p.xy += vec2(sin(uTime + aRand.x * 40.0), cos(uTime * 0.8 + aRand.y * 40.0)) * 0.9;

    // Particles part around the pointer.
    vec2 away = p.xy - uPointer;
    float push = 1.0 - smoothstep(0.0, 130.0, length(away));
    p.xy += normalize(away + 0.001) * push * 38.0 * (0.4 + aRand.z);
    p.z += push * aRand.w * 90.0;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(uSizeA, uSizeB, m) * (1.0 + burst * aRand.z);
    gl_PointSize = min(size * uDpr * uDist / max(-mv.z, 1.0), 14.0 * uDpr);
    vColor = mix(aColA, aColB, m);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, uOpacity * smoothstep(0.5, 0.3, d));
  }
`;

/** One stop in the story: the shape the cloud takes, and the section that calls for it. */
interface Stop {
  kind: string;
  el: HTMLElement;
  make: () => Shape;
  shape?: Shape;
  /** Document position, cached so frames never have to measure layout. */
  top: number;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function createScene(canvas: HTMLCanvasElement, count: number, maxDpr: number) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  const dpr = Math.min(window.devicePixelRatio, maxDpr);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 10000);
  const geometry = new BufferGeometry();
  const empty = () => new BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute("position", empty());
  geometry.setAttribute("aPosB", empty());
  geometry.setAttribute("aColA", empty());
  geometry.setAttribute("aColB", empty());
  geometry.setAttribute("aRand", new BufferAttribute(Float32Array.from({ length: count * 4 }, Math.random), 4));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    uniforms: {
      uMix: { value: 0 },
      uIntro: { value: 0 },
      uTime: { value: 0 },
      uDist: { value: 1 },
      uSizeA: { value: 2 },
      uSizeB: { value: 3 },
      uDpr: { value: dpr },
      uBurst: { value: 1 },
      uReel: { value: 0 },
      uWarp: { value: 0 },
      uOpacity: { value: 1 },
      uViewport: { value: new Vector2() },
      // Parked far off screen until a mouse moves.
      uPointer: { value: new Vector2(1e5, 1e5) },
      uPoseA: { value: [0, 0, 0, 0] },
      uPoseB: { value: [0, 0, 0, 0] },
      uCenterA: { value: new Vector2() },
      uCenterB: { value: new Vector2() },
    },
  });
  const u = material.uniforms;

  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  const stageEl = document.querySelector<HTMLElement>("[data-stage]")!;
  let stops: Stop[] = [];
  let loaded = "";
  let blank = false;
  let built = "";
  const pointer = new Vector2(1e5, 1e5);
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.set(event.clientX - canvas.clientWidth / 2, canvas.clientHeight / 2 - event.clientY);
  };

  const shapeOf = (stop: Stop) => (stop.shape ??= stop.make());

  // A pinned section reports where its spacer is, which is where it sits in the page.
  const measure = () => {
    for (const stop of stops) {
      const parent = stop.el.parentElement!;
      const el = parent.classList.contains("pin-spacer") ? parent : stop.el;
      stop.top = el.getBoundingClientRect().top + window.scrollY;
    }
  };

  // Build the later shapes while nothing is happening, so no scroll has to wait for one.
  const idle: (task: () => void) => number = window.requestIdleCallback
    ? (task) => window.requestIdleCallback(task, { timeout: 2000 })
    : (task) => window.setTimeout(task, 120);
  const prepare = () => {
    const next = stops.find((stop) => !stop.shape);
    if (!next) return;
    shapeOf(next);
    idle(prepare);
  };

  const load = (name: "position" | "aPosB", color: "aColA" | "aColB", shape: Shape) => {
    for (const [key, data] of [[name, shape.positions], [color, shape.colors]] as const) {
      const attribute = geometry.getAttribute(key) as BufferAttribute;
      (attribute.array as Float32Array).set(data);
      attribute.needsUpdate = true;
    }
  };

  const place = (side: "A" | "B", stop: Stop, shape: Shape, scroll: number) => {
    const pose = u[`uPose${side}`].value as number[];
    pose[0] = shape.anchor ? stop.top - scroll : 0;
    pose[1] = shape.center ? 1 : 0;
    pose[2] = shape.flow === "x" ? 1 : shape.flow === "z" ? 2 : 0;
    pose[3] = shape.wave ? 1 : 0;
    u[`uCenter${side}`].value.set(...(shape.center ?? [0, 0]));
  };

  async function build() {
    const lines = [...stageEl.querySelectorAll<HTMLElement>("[data-particle-text]")];
    const photo = stageEl.querySelector<HTMLImageElement>("[data-particle-photo]")!;
    const style = getComputedStyle(lines[0]);
    await Promise.all([
      // The text argument pulls in any extra subset a heading needs, such as the one with ₱.
      document.fonts.load(
        `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
        [...document.querySelectorAll("[data-talk]")].map((el) => el.textContent).join(""),
      ),
      photo.decode(),
    ]);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    // The observer also fires on start and on no-op resizes.
    if (built === `${width}x${height}`) return;
    built = `${width}x${height}`;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // At this distance one world unit on the z = 0 plane is one CSS pixel.
    camera.position.z = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
    u.uDist.value = camera.position.z;
    u.uViewport.value.set(width, height);

    const fromStage = () => stageEl.getBoundingClientRect();
    const sections = [...document.querySelectorAll<HTMLElement>("[data-shape]")];
    stops = [
      // Both stay put: the first screen is pinned for as long as they are visible.
      { kind: "name", el: stageEl, top: 0, make: () => textShape(lines, fromStage(), width, height, count) },
      { kind: "portrait", el: stageEl, top: 0, make: () => photoShape(photo, fromStage(), width, height, count) },
      ...sections.map((el): Stop => {
        const kind = el.dataset.shape!;
        const make = () => {
          if (kind === "grid") return gridShape(width, height, count);
          if (kind === "warp") return warpShape(width, height, count);
          if (kind === "wave") return waveShape(width, height, count);
          if (kind === "talk") {
            const words = [...el.querySelectorAll<HTMLElement>("[data-talk]")];
            return { ...textShape(words, el.getBoundingClientRect(), width, height, count), anchor: el };
          }
          return formShape(kind, width, height, count);
        };
        return { kind, el, make, top: 0 };
      }),
    ];
    // Both need the pinned first screen to be measured, so build them now.
    shapeOf(stops[0]);
    shapeOf(stops[1]);
    measure();
    loaded = "";
    blank = false;
    idle(prepare);
  }

  function render(time: number) {
    if (!stops.length) return;
    const vh = window.innerHeight;
    const scroll = window.scrollY;
    // 0 → 1 is driven by the intro's scroll timeline; every later stop by its
    // section rising into view.
    let t = stage.mix;
    let entered = 0;
    for (let i = 2; i < stops.length; i++) {
      entered += clamp((vh - stops[i].top + scroll) / (vh * 0.85));
    }
    if (entered > 0) t = 1 + entered;

    const from = Math.min(Math.floor(t), stops.length - 2);
    const mix = t - from;
    const a = stops[from];
    const b = stops[from + 1];
    const alphaOf = (stop: Stop) => ALPHA[stop.kind] ?? 1;
    let opacity = stage.opacity;
    if (from === 1) opacity += (alphaOf(b) - opacity) * clamp(mix * 3);
    else if (from > 1) opacity = alphaOf(a) + (alphaOf(b) - alphaOf(a)) * mix;

    if (opacity <= 0.001) {
      // Clear once, then stop drawing until the particles are needed again.
      if (!blank) renderer.clear();
      blank = true;
      return;
    }
    blank = false;

    const shapeA = shapeOf(a);
    const shapeB = shapeOf(b);
    const key = `${from}`;
    if (loaded !== key) {
      loaded = key;
      load("position", "aColA", shapeA);
      load("aPosB", "aColB", shapeB);
      u.uSizeA.value = shapeA.pointSize;
      u.uSizeB.value = shapeB.pointSize;
    }
    place("A", a, shapeA, scroll);
    place("B", b, shapeB, scroll);
    // Big bursts for the big moments, a gentler reshuffle between services.
    u.uBurst.value = from === 0 ? 1 : b.kind === "talk" || b.kind === "grid" ? 0.6 : 0.22;
    u.uPointer.value.lerp(pointer, 0.12);
    u.uOpacity.value = opacity;
    u.uMix.value = mix;
    u.uIntro.value = stage.intro;
    u.uReel.value = stage.reel;
    u.uWarp.value = stage.warp;
    u.uTime.value = time;
    renderer.render(scene, camera);
  }

  let timer = 0;
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(build, 200);
  });

  return {
    async start() {
      await build();
      renderer.compile(scene, camera);
      gsap.ticker.add(render);
      ScrollTrigger.addEventListener("refresh", measure);
      observer.observe(canvas);
      window.addEventListener("pointermove", onPointer, { passive: true });
      stage.ready = true;
      stage.onReady.forEach((listener) => listener());
    },
    dispose() {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      gsap.ticker.remove(render);
      ScrollTrigger.removeEventListener("refresh", measure);
      stops = [];
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      stage.ready = false;
    },
  };
}
