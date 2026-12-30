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
import { loadedTo } from "../lib/loader";
import { gsap, remeasure, ScrollTrigger, stage } from "../lib/scroll";
import { createPace } from "./pace";
import { formShape, gridShape, photoShape, textShape, warpShape, waveShape, type Shape } from "./shapes";
import { createSystem } from "./system";

const FOV = 45;
/** Radius of the loading ring as a share of the shorter side: half of the 28vmin in index.html. */
const RING = 0.14;
/** How bright the cloud is behind each kind of section. */
const ALPHA: Record<string, number> = { grid: 0.4, warp: 0.85, wave: 0.3 };

const vertexShader = /* glsl */ `
  attribute vec3 aPosB;
  attribute vec3 aColA;
  attribute vec3 aColB;
  attribute vec4 aRand;
  uniform float uMix, uIntro, uTime, uDist, uSizeA, uSizeB, uDpr, uGrain, uBurst, uReel, uWarp;
  uniform float uRing, uOpen, uSpin, uFall;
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

  /** How far out the disc goes, in ring radii. */
  #define EDGE 4.4

  mat2 turn(float a) {
    return mat2(cos(a), sin(a), -sin(a), cos(a));
  }

  // open: 0 is a flat ring, 1 a tilted galaxy. fallen: 1 is at the centre.
  vec3 galaxy(float ring, float reach, float angle, float spin, float depth, float open, float fallen, out vec3 color) {
    // Evenly spread round the ring, bunched into two trailing arms once open.
    float a = angle + open * (0.46 * sin(2.0 * angle) + 1.3 * log(reach)) - spin - fallen * 4.0;
    float r = ring * reach * (1.0 - fallen);
    vec3 g = vec3(cos(a) * r, sin(a) * r, depth * r * 0.25 * open);
    g.yz = turn(-open * 1.05) * g.yz;
    g.xy = turn(open * 0.32) * g.xy;

    vec3 lagoon = vec3(0.31, 0.878, 0.776);
    vec3 mango = vec3(1.0, 0.702, 0.278);
    vec3 bone = vec3(0.929, 0.922, 0.894);
    color = mix(lagoon, mango, smoothstep(1.2, 3.2, reach));
    color = mix(color, bone, max(open * (1.0 - smoothstep(0.5, 0.95, reach)), fallen));
    return g;
  }

  // The loading ring, which opens into a galaxy and then drains into its own centre.
  vec3 opening(out vec3 color) {
    float band = pow(aRand.x, 1.6);
    float reach = mix(1.0 + (aRand.x - 0.5) * 0.02, mix(0.5, EDGE, band), uOpen);
    // The inside goes first and drags the arms in after it.
    float f = clamp((uFall - band * 0.4) / 0.6, 0.0, 1.0);
    return galaxy(uRing, reach, aRand.y * 6.2831853, uSpin * pow(reach, -0.3), aRand.w - 0.5, uOpen, f * f * f, color);
  }

  void main() {
    // Each particle leaves and arrives at its own moment.
    float m = smoothstep(0.0, 1.0, clamp((uMix - aRand.x * 0.35) / 0.65, 0.0, 1.0));
    vec3 p = mix(pose(position, uPoseA, uCenterA), pose(aPosB, uPoseB, uCenterB), m);

    // Mid-flight the cloud bursts past the camera.
    float burst = sin(m * 3.14159265) * uBurst;
    p.xy += (aRand.yz - 0.5) * burst * uViewport * 0.9;
    p.z += burst * aRand.w * uDist * 0.8;

    float i = clamp((uIntro - aRand.y * 0.2) / 0.8, 0.0, 1.0);
    i = 1.0 - pow(1.0 - i, 3.0);
    // Out of the collapsed galaxy in every direction, some of it past the camera, then round to the name.
    vec3 glow;
    p = mix(opening(glow), p, i);
    float blast = sin(i * 3.14159265);
    float way = aRand.x * 6.2831853 - i * 1.6;
    p.xy += vec2(cos(way), sin(way)) * blast * sqrt(aRand.z) * uViewport * 0.42;
    p.z += blast * aRand.w * aRand.w * uDist * 0.7;

    // As a ring they keep still and small, so it matches the drawn one.
    float loose = max(uOpen, i);
    p.xy += vec2(sin(uTime + aRand.x * 40.0), cos(uTime * 0.8 + aRand.y * 40.0)) * 0.9 * loose;

    // Particles part around the pointer.
    vec2 away = p.xy - uPointer;
    float push = 1.0 - smoothstep(0.0, 130.0, length(away));
    // Not while they stand in for the ring or sit in one point.
    push *= max(uOpen * (1.0 - uFall), i);
    p.xy += normalize(away + 0.001) * push * 38.0 * (0.4 + aRand.z);
    p.z += push * aRand.w * 90.0;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(uSizeA, uSizeB, m) * (1.0 + burst * aRand.z) * mix(0.45, 1.0, loose);
    gl_PointSize = min(size * uGrain * uDpr * uDist / max(-mv.z, 1.0), 14.0 * uDpr);
    vColor = mix(glow, mix(aColA, aColB, m), i);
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
  /** Its shape on the graphics card, sent once and then only pointed at. */
  buffers: { position: BufferAttribute; color: BufferAttribute };
  /** What it is drawn from is still downloading */
  pending?: boolean;
  /** Document position, cached so frames never have to measure layout. */
  top: number;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function createScene(canvas: HTMLCanvasElement, count: number, maxDpr: number) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  const dpr = Math.min(window.devicePixelRatio, maxDpr);
  renderer.setPixelRatio(dpr);
  // Asking whether each shader compiled makes the page wait for the graphics card.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;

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
      uRing: { value: 0 },
      uOpen: { value: 0 },
      uSpin: { value: 0 },
      uFall: { value: 0 },
      uTime: { value: 0 },
      uDist: { value: 1 },
      uSizeA: { value: 2 },
      uSizeB: { value: 3 },
      uDpr: { value: dpr },
      // Makes up for particles that a slow device leaves out by drawing the rest bigger.
      uGrain: { value: 1 },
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
  const { uIntro, uMix, uTime, uDist, uDpr, uGrain, uViewport, uPointer, uOpacity } = u;
  const system = createSystem(Math.round(count * 0.9), {
    uIntro, uMix, uTime, uDist, uDpr, uGrain, uViewport, uPointer, uOpacity,
  });
  scene.add(system.points);
  const pace = createPace(({ resolution, particles }) => {
    renderer.setPixelRatio(dpr * resolution);
    u.uDpr.value = dpr * resolution;
    u.uGrain.value = 1 / Math.sqrt(particles);
    geometry.setDrawRange(0, Math.round(count * particles));
    system.thin(particles);
  });

  // Never seen: three.js sends its buffers to the graphics card anyway, ahead of the scroll that needs them.
  const courier = new Points(new BufferGeometry(), new ShaderMaterial({ visible: false }));
  courier.frustumCulled = false;

  let stops: Stop[] = [];
  /** Buffers outlive a rebuild, so a resize refills them instead of leaving old ones behind. */
  const buffers: Stop["buffers"][] = [];
  let blank = false;
  let built = "";
  const pointer = new Vector2(1e5, 1e5);
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.set(event.clientX - canvas.clientWidth / 2, canvas.clientHeight / 2 - event.clientY);
  };

  const shapeOf = (stop: Stop) => {
    if (!stop.shape) {
      stop.shape = stop.make();
      const { position, color } = stop.buffers;
      position.array = stop.shape.positions;
      color.array = stop.shape.colors;
      position.needsUpdate = color.needsUpdate = true;
    }
    return stop.shape;
  };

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
    // Sampling a shape can drop a frame, which would show during the opening.
    if (stage.intro < 1) {
      window.setTimeout(prepare, 300);
      return;
    }
    const next = stops.find((stop) => !stop.shape && !stop.pending);
    if (!next) return;
    shapeOf(next);
    courier.geometry.setAttribute("position", next.buffers.position);
    courier.geometry.setAttribute("color", next.buffers.color);
    idle(prepare);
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
    const fontOf = (el: Element) => {
      const style = getComputedStyle(el);
      return `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    };
    // The name, and the text under it that decides where it sits. The photo arrives behind the opening.
    await Promise.all([document.fonts.load(fontOf(lines[0])), document.fonts.load(fontOf(stageEl))]);
    remeasure();
    loadedTo(85);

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
    u.uRing.value = Math.min(width, height) * RING;

    const fromStage = () => stageEl.getBoundingClientRect();
    const stageBox = fromStage();
    const onStage = (el: HTMLElement) => {
      const box = el.getBoundingClientRect();
      return new DOMRect(box.left - stageBox.left, box.top - stageBox.top, box.width, box.height);
    };
    const nodes = [...stageEl.querySelectorAll<HTMLElement>("[data-node]")];
    const floors = nodes.map((node) => onStage(node.parentElement!).bottom);
    system.place(nodes.map(onStage), floors, width, height);
    const sections = [...document.querySelectorAll<HTMLElement>("[data-shape]")];
    const portrait = {
      kind: "portrait",
      el: stageEl,
      top: 0,
      make: () => photoShape(photo, fromStage(), width, height, count),
      pending: true,
    };
    const plans: Omit<Stop, "buffers">[] = [
      // Both stay put: the first screen is pinned for as long as they are visible.
      { kind: "name", el: stageEl, top: 0, make: () => textShape(lines, fromStage(), width, height, count) },
      portrait,
      ...sections.map((el) => {
        const kind = el.dataset.shape!;
        const make = () => {
          if (kind === "grid") return gridShape(width, height, count);
          if (kind === "warp") return warpShape(width, height, count);
          if (kind === "wave") return waveShape(width, height, count);
          if (kind === "talk") {
            const words = [...el.querySelectorAll<HTMLElement>("[data-talk]")];
            return { ...textShape(words, el.getBoundingClientRect(), width, height, count), anchor: el };
          }
          const form = formShape(kind, width, height, count);
          // On narrow screens it sits above the text, so it scrolls with it rather than ending up underneath.
          return width < 768 ? { ...form, anchor: el } : form;
        };
        return { kind, el, make, top: 0 };
      }),
    ];
    stops = plans.map((plan, i) =>
      Object.assign(plan, { buffers: (buffers[i] ??= { position: empty(), color: empty() }) }),
    );
    shapeOf(stops[0]);
    measure();
    blank = false;
    idle(prepare);

    const current = stops;
    photo.decode().then(
      () => {
        portrait.pending = false;
        if (stops === current) idle(prepare);
      },
      // Without the photo the name simply stays in its place.
      () => {},
    );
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
    pace(performance.now());

    const drawnA = a.pending ? stops[0] : a;
    const shapeA = shapeOf(drawnA);
    // While none of it shows, a shape that isn't built yet can wait for prepare() instead of costing a frame.
    const drawnB = b.pending || (!b.shape && mix === 0) ? drawnA : b;
    const shapeB = shapeOf(drawnB);
    // three.js only rebinds the ones that changed.
    geometry.setAttribute("position", drawnA.buffers.position);
    geometry.setAttribute("aColA", drawnA.buffers.color);
    geometry.setAttribute("aPosB", drawnB.buffers.position);
    geometry.setAttribute("aColB", drawnB.buffers.color);
    u.uSizeA.value = shapeA.pointSize;
    u.uSizeB.value = shapeB.pointSize;
    place("A", a, shapeA, scroll);
    place("B", b, shapeB, scroll);
    // Big bursts for the big moments, a gentler reshuffle between services.
    u.uBurst.value = from === 0 ? 1 : b.kind === "talk" || b.kind === "grid" ? 0.6 : 0.22;
    u.uPointer.value.lerp(pointer, 0.12);
    system.update(pointer, canvas.clientWidth, canvas.clientHeight);
    system.points.visible = from === 0 && mix < 0.5;
    // Still drawn at zero, so the first costly frame is over before anything shows.
    u.uOpacity.value = opacity * stage.arrive;
    u.uMix.value = mix;
    u.uIntro.value = stage.intro;
    u.uOpen.value = stage.open;
    u.uSpin.value = stage.spin;
    u.uFall.value = stage.fall;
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

  const onLost = () => stage.onLost.forEach((listener) => listener(true));
  const onRestored = () => stage.onLost.forEach((listener) => listener(false));

  return {
    async start() {
      // The shaders compile in the background while the font arrives.
      await Promise.all([build(), renderer.compileAsync(scene, camera)]);
      scene.add(courier);
      canvas.addEventListener("webglcontextlost", onLost);
      canvas.addEventListener("webglcontextrestored", onRestored);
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
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      stops = [];
      courier.geometry.dispose();
      courier.material.dispose();
      geometry.dispose();
      material.dispose();
      system.dispose();
      renderer.dispose();
      stage.ready = false;
    },
  };
}
