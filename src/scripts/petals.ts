/** The 3D petal shower (पुष्प वर्षा). Loaded on demand, because Three.js is the heaviest part of the site. */
import {
  AmbientLight, BufferAttribute, Color, DirectionalLight, DoubleSide, InstancedMesh, MeshStandardMaterial,
  Object3D, PerspectiveCamera, PlaneGeometry, Scene, WebGLRenderer,
} from 'three';

export interface PetalShower {
  /** Starts a fresh shower, replacing any petals still falling. */
  start(petalCount: number): void;
}

interface Petal {
  x: number; y: number; z: number;
  fallSpeed: number; swaySpeed: number; spinSpeed: number;
  /** Offset that keeps petals from moving in unison. */
  phase: number;
  size: number;
}

const MAX_PETALS = 110;
const PETAL_COLOURS = ['#E9962B', '#F0B93A', '#D9661F', '#B5282B', '#F6C65B'];
/** Height, in scene units, below which a petal has left the screen. */
const FLOOR = -8;
/** Frames slower than this are counted; after too many the shower is switched off for good. */
const SLOW_FRAME_MS = 45;
const SLOW_FRAMES_ALLOWED = 25;

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

/** Bends a flat sheet into a cupped marigold petal, narrow at its base. */
function createPetalGeometry() {
  const geometry = new PlaneGeometry(1, 1.35, 4, 6);
  const vertices = geometry.attributes.position as BufferAttribute;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const distanceFromBase = (y + 0.675) / 1.35;
    const width = 0.22 + 0.78 * Math.sin(distanceFromBase * 0.7 * Math.PI);
    const cupping = x * x * 1.1 + (distanceFromBase - 0.4) ** 2 * 0.55;
    vertices.setXYZ(i, x * width, y - x * x * distanceFromBase * 0.5, cupping);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Prepares the petal shower on a canvas that lies over the page and ignores touches.
 * @throws when the device has no usable WebGL; callers then go without petals
 */
export function createPetalShower(): PetalShower {
  const canvas = document.createElement('canvas');
  canvas.className = 'petals';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  const renderer = new WebGLRenderer({
    canvas, alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true,
  });
  document.body.append(canvas);

  const camera = new PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.z = 14;
  const sunlight = new DirectionalLight('#fff1d6', 2.6);
  sunlight.position.set(-3, 6, 8);
  const petalMesh = new InstancedMesh(
    createPetalGeometry(), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.75 }), MAX_PETALS,
  );
  petalMesh.frustumCulled = false;
  const colours = PETAL_COLOURS.map((colour) => new Color(colour));
  for (let i = 0; i < MAX_PETALS; i++) petalMesh.setColorAt(i, colours[i % colours.length]!);
  const scene = new Scene();
  scene.add(new AmbientLight('#ffe3bd', 1.5), sunlight, petalMesh);

  const petalPose = new Object3D();
  let petals: Petal[] = [];
  let frameRequest = 0;
  let previousFrameTime = 0;
  let clock = 0;
  let slowFrames = 0;
  let isRetired = false;

  function fitToScreen() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }

  function stop() {
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    canvas.hidden = true;
  }

  function drawFrame(now: number) {
    const frameTime = now - previousFrameTime;
    previousFrameTime = now;
    const seconds = Math.max(0, Math.min(frameTime, 50)) / 1000;
    clock += seconds;

    // A phone that cannot keep up loses the petals, not the invitation. Very long gaps are a hidden tab.
    if (frameTime > SLOW_FRAME_MS && frameTime < 500) slowFrames++;
    isRetired ||= slowFrames > SLOW_FRAMES_ALLOWED;
    if (isRetired || petals.every((petal) => petal.y <= FLOOR)) return stop();

    petals.forEach((petal, i) => {
      petal.y -= petal.fallSpeed * seconds;
      const turn = clock * petal.spinSpeed + petal.phase;
      petalPose.position.set(petal.x + Math.sin(clock * petal.swaySpeed + petal.phase) * 0.7, petal.y, petal.z);
      petalPose.rotation.set(turn, turn * 0.6, Math.sin(turn) * 0.8);
      petalPose.scale.setScalar(petal.size);
      petalPose.updateMatrix();
      petalMesh.setMatrixAt(i, petalPose.matrix);
    });
    petalMesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    frameRequest = requestAnimationFrame(drawFrame);
  }

  addEventListener('resize', () => { if (frameRequest) fitToScreen(); });
  canvas.addEventListener('webglcontextlost', () => { isRetired = true; stop(); });

  return {
    start(petalCount) {
      if (isRetired) return;
      const halfWidth = 5.6 * Math.min(innerWidth / innerHeight, 2);
      petals = Array.from({ length: Math.min(petalCount, MAX_PETALS) }, () => ({
        x: randomBetween(-halfWidth, halfWidth),
        y: randomBetween(5.5, 12),
        z: randomBetween(-3, 2),
        fallSpeed: randomBetween(3.4, 5.4),
        swaySpeed: randomBetween(0.8, 2.2),
        spinSpeed: randomBetween(0.9, 2.9),
        phase: randomBetween(0, 2 * Math.PI),
        size: randomBetween(0.17, 0.34),
      }));
      petalMesh.count = petals.length;
      slowFrames = 0;
      canvas.hidden = false;
      fitToScreen();
      if (frameRequest) return;
      previousFrameTime = performance.now();
      frameRequest = requestAnimationFrame(drawFrame);
    },
  };
}
