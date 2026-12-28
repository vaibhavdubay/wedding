/**
 * Plays the invitation like a film.
 *
 * The scenes are animated by scroll position, so moving the scroll moves the film. Elements marked with
 * data-stop="Scene name" are where the film rests. A scene taller than the screen is shown from its top, and
 * then the film moves on to its foot, so that small phones miss nothing. Every control and the guest's own scrolling
 * work on the same scroll position, so they can never disagree.
 */

interface Stop {
  element: HTMLElement;
  sceneName: string;
  /** How long the film rests here, longer where there is more to read. */
  restTime: number;
}

/** One place where the film rests: a scene, or the foot of a scene taller than the screen. */
interface View {
  stop: Stop;
  /** The scroll position that shows it. */
  position: number;
  restTime: number;
}

/** What the film is doing now. Times are in milliseconds at normal speed. */
type Motion =
  | { kind: 'resting'; remaining: number }
  | { kind: 'travelling'; from: number; to: number; duration: number; elapsed: number };

interface PlayerOptions {
  prefersReducedMotion: boolean;
  /** Called with the id of the ceremony on screen, or an empty string outside the ceremonies. */
  onSceneChange: (sceneId: string) => void;
}

const SPEEDS = [1, 1.5, 2, 0.75];
/** Scroll distance that still counts as being at a stop, and the space kept around a scene. */
const STOP_TOLERANCE = 12;
const STEP_TIME = 650;
const MARGIN = 16;
/** The buttons and labels fixed over the top of the page; the film keeps scenes clear of them. */
const TOP_LABELS = '.lang, .draft';
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab'];

export function createPlayer({ prefersReducedMotion, onSceneChange }: PlayerOptions) {
  const panel = document.getElementById('player')!;
  const scrubber = document.getElementById('seek') as HTMLInputElement;
  const playButton = document.getElementById('play')!;
  const speedButton = document.getElementById('speed')!;
  const sceneLabel = document.getElementById('scene')!;

  const stops: Stop[] = [...document.querySelectorAll<HTMLElement>('[data-stop]')].map((element) => {
    const wordCount = element.textContent!.trim().split(/\s+/).length;
    return { element, sceneName: element.dataset.stop!, restTime: Math.max(1400 + Math.min(3600, wordCount * 110), Number(element.dataset.rest ?? 0)) };
  });
  // Backdrops come before the words in the page but can lie below them, so the order on screen decides.
  stops.sort((a, b) => a.element.getBoundingClientRect().top - b.element.getBoundingClientRect().top);

  let motion: Motion | null = null;
  let isPlaying = false;
  let speed = SPEEDS[0]!;
  let frameRequest = 0;
  let previousFrameTime = 0;
  let currentStop: Stop | null = null;
  let screenLock: WakeLockSentinel | null = null;

  const lastScrollPosition = () => document.documentElement.scrollHeight - innerHeight;
  const jumpTo = (top: number) => scrollTo({ top, behavior: 'instant' });

  let knownViews: View[] | null = null;
  let isReflecting = false;

  /** The places where the film rests, measured again only after the layout has changed. */
  const getViews = () => (knownViews ??= measureViews());

  /**
   * Works out the places where the film rests, in order down the page. The layout follows the
   * screen: a scene is centred between the top labels and the controls, and one too tall for that space also gets a
   * second place at its foot.
   */
  function measureViews(): View[] {
    const labelBottoms = [...document.querySelectorAll(TOP_LABELS)].map((label) => label.getBoundingClientRect().bottom);
    const topRoom = Math.max(0, ...labelBottoms);
    const freeHeight = innerHeight - panel.offsetHeight - topRoom;
    const toScrollPosition = (top: number) => Math.round(Math.max(0, Math.min(lastScrollPosition(), top)));
    return stops.flatMap((stop) => {
      const { top, height } = stop.element.getBoundingClientRect();
      const pageTop = top + scrollY;
      const head = toScrollPosition(pageTop - topRoom - Math.max(MARGIN, (freeHeight - height) / 2));
      const foot = toScrollPosition(pageTop + height + MARGIN - freeHeight - topRoom);
      if (height + 2 * MARGIN <= freeHeight || foot <= head + STOP_TOLERANCE) return [{ stop, position: head, restTime: stop.restTime }];
      // The reading time is shared, with a little more for the extra movement.
      const restTime = stop.restTime * 0.6;
      return [{ stop, position: head, restTime }, { stop, position: foot, restTime }];
    }).sort((a, b) => a.position - b.position);
  }

  const findNextView = () => getViews().find(({ position }) => position > scrollY + STOP_TOLERANCE);

  function findNearestView() {
    const views = getViews();
    const distances = views.map(({ position }) => Math.abs(position - scrollY));
    return views[distances.indexOf(Math.min(...distances))]!;
  }

  /** Starts moving to a view; the duration grows with the distance unless one is given. */
  function travelTo({ position: to }: View, fixedDuration?: number) {
    const from = scrollY;
    const unhurried = Math.max(900, Math.min(3000, (Math.abs(to - from) / innerHeight) * 1800));
    motion = { kind: 'travelling', from, to, duration: prefersReducedMotion ? 1 : (fixedDuration ?? unhurried), elapsed: 0 };
    startFrames();
  }

  function advanceFrame(now: number) {
    const elapsed = Math.min(now - previousFrameTime, 60) * speed;
    previousFrameTime = now;

    if (motion?.kind === 'travelling') {
      motion.elapsed += elapsed;
      const progress = Math.min(1, motion.elapsed / motion.duration);
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
      jumpTo(motion.from + (motion.to - motion.from) * eased);
      if (progress === 1) motion = isPlaying ? { kind: 'resting', remaining: findNearestView().restTime } : null;
    } else if (motion?.kind === 'resting') {
      motion.remaining -= elapsed;
      if (motion.remaining <= 0) {
        const nextView = findNextView();
        if (nextView) travelTo(nextView);
        else pause();
      }
    }
    frameRequest = motion ? requestAnimationFrame(advanceFrame) : 0;
  }

  function startFrames() {
    if (frameRequest) return;
    previousFrameTime = performance.now();
    frameRequest = requestAnimationFrame(advanceFrame);
  }

  function setPlaying(playing: boolean) {
    isPlaying = playing;
    panel.classList.toggle('playing', playing);
    playButton.setAttribute('aria-label', playing ? playButton.dataset.pause! : playButton.dataset.play!);
  }

  /**
   * Plays from the current position, or from the beginning when the film has ended.
   * @param firstRest how long to stay on the current scene before moving
   */
  async function play(firstRest = 400) {
    if (!findNextView()) jumpTo(0);
    setPlaying(true);
    motion = { kind: 'resting', remaining: firstRest };
    startFrames();
    try {
      // Keeps the phone's screen from dimming during the film, where the browser allows it.
      const lock = await navigator.wakeLock.request('screen');
      if (isPlaying && !screenLock) screenLock = lock;
      else await lock.release();
    } catch { /* The film plays without it. */ }
  }

  function pause() {
    setPlaying(false);
    motion = null;
    void screenLock?.release();
    screenLock = null;
  }

  /** Keeps the scrubber, the scene name and the music in step with the scroll position. */
  function reflectScroll() {
    const progress = scrollY / Math.max(1, lastScrollPosition());
    scrubber.value = String(Math.round(progress * Number(scrubber.max)));
    scrubber.style.setProperty('--played', `${progress * 100}%`);

    const nearestStop = findNearestView().stop;
    if (nearestStop === currentStop) return;
    currentStop = nearestStop;
    sceneLabel.textContent = nearestStop.sceneName;
    scrubber.setAttribute('aria-valuetext', nearestStop.sceneName);
    onSceneChange(nearestStop.element.closest('.band')?.id ?? '');
  }

  /** The guest has the last word: scrolling by hand takes over from the film. */
  function yieldToGuest(event: Event) {
    if (motion && !panel.contains(event.target as Node)) pause();
  }

  playButton.addEventListener('click', () => (isPlaying ? pause() : void play()));
  document.getElementById('next')!.addEventListener('click', () => {
    const nextView = findNextView();
    if (nextView) travelTo(nextView, STEP_TIME);
  });
  document.getElementById('prev')!.addEventListener('click', () => {
    const views = getViews();
    travelTo(views.findLast(({ position }) => position < scrollY - STOP_TOLERANCE) ?? views[0]!, STEP_TIME);
  });
  speedButton.addEventListener('click', () => {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]!;
    speedButton.textContent = `${speed}×`;
    speedButton.setAttribute('aria-label', `${speedButton.dataset.label}: ${speed}×`);
  });
  scrubber.addEventListener('input', () => {
    pause();
    jumpTo((Number(scrubber.value) / Number(scrubber.max)) * lastScrollPosition());
  });

  addEventListener('wheel', yieldToGuest, { passive: true });
  addEventListener('touchmove', yieldToGuest, { passive: true });
  addEventListener('keydown', (event) => { if (SCROLL_KEYS.includes(event.key)) yieldToGuest(event); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('scroll', () => {
    if (isReflecting) return;
    isReflecting = true;
    requestAnimationFrame(() => {
      isReflecting = false;
      reflectScroll();
    });
  }, { passive: true });
  const remeasure = () => {
    knownViews = null;
    reflectScroll();
  };
  addEventListener('resize', remeasure);
  // Fonts arriving, or a guest's name being filled in, move everything below them.
  new ResizeObserver(remeasure).observe(document.body);

  panel.hidden = false;
  reflectScroll();
  return { play };
}
