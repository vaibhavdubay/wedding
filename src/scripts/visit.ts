/**
 * Facts remembered in session storage, so they last until the guest closes the tab. The inline script in
 * Invitation.astro reads the first three before the page is painted, so their names must match there.
 *
 * - side:    which family's invitation the guest chose: groom, bride or both
 * - patrika: the personal link already opened, or "open" for the general one
 * - inside:  the guest is past the opening, so the arrival animation is not repeated
 * - film:    start the film on the next page
 */
type VisitFact = 'side' | 'patrika' | 'inside' | 'film';

/** Saves one fact. Browsers may refuse storage in private mode; the invitation works without it. */
export function remember(fact: VisitFact, value: string) {
  try {
    sessionStorage.setItem(fact, value);
  } catch { /* Storage is unavailable. */ }
}

/** Reads one fact and forgets it, for messages passed from one page to the next. */
export function takeOnce(fact: VisitFact): string | null {
  try {
    const value = sessionStorage.getItem(fact);
    sessionStorage.removeItem(fact);
    return value;
  } catch {
    return null;
  }
}
