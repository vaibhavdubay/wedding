/**
 * Entry point of every invitation page. Each feature lives in its own module;
 * this file connects them to each other and to the buttons.
 */
import { startCountdown } from './countdown';
import { setUpOpening } from './opening';
import { setUpPdfButtons } from './pdf-buttons';
import { describeInvitation, personalisePage } from './personalise';
import type { PetalShower } from './petals';
import { createPlayer } from './player';
import { createSound } from './sound';

const PETALS = { opening: 70, wedding: 90, button: 80 };
/** Time for the names to write themselves in before the film moves on, in milliseconds. */
const FIRST_SCENE_REST = 3600;

const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const personal = personalisePage();

let petalShower: Promise<PetalShower | null> | undefined;

/**
 * Loads the 3D petals once, and only where they should run smoothly.
 * @returns null on slow networks, modest phones, reduced motion or missing WebGL
 */
function loadPetals(): Promise<PetalShower | null> {
  const { connection, deviceMemory = 4, hardwareConcurrency } = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const hasSlowNetwork = connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? '');
  if (prefersReducedMotion || hasSlowNetwork || deviceMemory < 3 || hardwareConcurrency < 4) return Promise.resolve(null);
  return (petalShower ??= import('./petals').then((module) => module.createPetalShower()).catch(() => null));
}

/** Drops petals over the page, or does nothing where petals are unavailable. */
async function dropPetals(petalCount: number) {
  (await loadPetals())?.start(petalCount);
}

/** Lets artwork move only while it is on screen, and drops petals once when the Vivah knot appears. */
function watchScenes() {
  const artworkObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('awake', isIntersecting);
  }, { rootMargin: '10% 0px' });
  for (const scene of document.querySelectorAll('.hero, .mangal, .title, .band, .family')) artworkObserver.observe(scene);

  const weddingKnot = document.querySelector('.gathbandhan');
  if (!weddingKnot) return;
  const knotObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    knotObserver.disconnect();
    void dropPetals(PETALS.wedding);
  }, { threshold: 0.6 });
  knotObserver.observe(weddingKnot);
}

// Browsers allow sound only after a tap, so the music is created on the first one.
let sound: ReturnType<typeof createSound> | undefined;
const musicButton = document.getElementById('sound')!;
musicButton.addEventListener('click', () => {
  const turnOn = musicButton.getAttribute('aria-pressed') !== 'true';
  sound ??= createSound();
  sound.setPlaying(turnOn);
  musicButton.setAttribute('aria-pressed', String(turnOn));
});

const player = createPlayer({ prefersReducedMotion, onSceneChange: (sceneId) => sound?.enterScene(sceneId) });
setUpOpening({
  guestParam: personal?.guestParam ?? null,
  prefersReducedMotion,
  onUntie: () => void dropPetals(PETALS.opening),
  onFilmStart: () => { if (!prefersReducedMotion) void player.play(FIRST_SCENE_REST); },
});
startCountdown();
watchScenes();

const invitation = describeInvitation(personal, 'book');
setUpPdfButtons(() => invitation);
// A link ending in #pdf skips the opening and makes the PDF at once. Reloading does not make it again.
if (location.hash === '#pdf') {
  history.replaceState(null, '', location.pathname + location.search);
  document.querySelector<HTMLElement>('[data-pdf="download"]')!.click();
}

const flowersButton = document.getElementById('flowers')!;
flowersButton.addEventListener('click', () => void dropPetals(PETALS.button));
addEventListener('load', async () => { flowersButton.hidden = !(await loadPetals()); });
