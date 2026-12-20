import { remember, takeOnce } from './visit';

/** How long each step of the opening takes, in milliseconds. Matches the transitions in global.css. */
const UNFOLD_TIME = 1300;
const FAMILY_NAME_TIME = 900;
const FADE_TIME = 700;

interface OpeningOptions {
  /** The raw ?to= value of a personal link, or null. */
  guestParam: string | null;
  prefersReducedMotion: boolean;
  onUntie: () => void;
  /** Called when the guest has come in through the full opening rather than skipping it. */
  onFilmStart: () => void;
}

/** Runs the closed patrika: untying the thread, choosing a side, skipping, and entering the page. */
export function setUpOpening({ guestParam, prefersReducedMotion, onUntie, onFilmStart }: OpeningOptions) {
  const root = document.documentElement;
  const page = document.getElementById('page')!;
  const opening = document.getElementById('opening')!;
  const insideOfPatrika = opening.querySelector<HTMLElement>('.inside')!;
  const untieButton = document.getElementById('untie')!;
  const isClosed = () => root.classList.contains('closed');

  /** Fades the patrika away and hands the page to the guest. */
  function enterPage({ startFilm }: { startFilm: boolean }) {
    if (root.classList.contains('leaving')) return;
    remember('patrika', guestParam ?? 'open');
    remember('inside', 'yes');
    page.inert = false;
    root.classList.add('leaving');
    setTimeout(() => {
      root.classList.remove('closed', 'leaving', 'untied');
      page.querySelector<HTMLElement>('h1')!.focus({ preventScroll: true });
      if (startFilm) onFilmStart();
    }, prefersReducedMotion ? 0 : FADE_TIME);
  }

  /** Opens the patrika. The general one then asks for a side; a family's own one goes straight in. */
  function untieThread() {
    if (root.classList.contains('untied')) return;
    root.classList.add('untied');
    insideOfPatrika.inert = false;
    onUntie();
    setTimeout(() => {
      const sideQuestion = document.getElementById('ask');
      if (sideQuestion) sideQuestion.focus();
      else setTimeout(() => enterPage({ startFilm: true }), FAMILY_NAME_TIME);
    }, prefersReducedMotion ? 0 : UNFOLD_TIME);
  }

  for (const sideLink of opening.querySelectorAll<HTMLAnchorElement>('[data-side]')) {
    sideLink.addEventListener('click', (event) => {
      const side = sideLink.dataset.side!;
      remember('side', side);
      remember('patrika', guestParam ?? 'open');
      if (side !== 'both') return remember('film', 'yes');
      event.preventDefault(); // The page behind the patrika is already the one for both families.
      enterPage({ startFilm: true });
    });
  }

  if (!isClosed()) {
    remember('inside', 'yes');
    if (takeOnce('film')) onFilmStart();
    return;
  }

  page.inert = true;
  insideOfPatrika.inert = true;
  untieButton.focus({ preventScroll: true });
  untieButton.addEventListener('click', untieThread);
  opening.querySelector('.patrika')!.addEventListener('click', untieThread);
  document.getElementById('skip')!.addEventListener('click', () => enterPage({ startFilm: false }));
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isClosed()) enterPage({ startFilm: false });
  });
}
