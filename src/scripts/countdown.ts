/** The live countdown under the names, to the first ceremony by the clock in India wherever the guest is. */
const DAY = 86_400_000;
const UNITS = [['days', DAY, Infinity], ['hours', 3_600_000, 24], ['minutes', 60_000, 60], ['seconds', 1000, 60]] as const;

/** Starts the countdown, or says that the celebrations have begun. It stays hidden once they are over. */
export function startCountdown() {
  const countdown = document.querySelector<HTMLElement>('.countdown')!;
  const { first, last, begun } = countdown.dataset as Record<'first' | 'last' | 'begun', string>;
  const start = Date.parse(`${first}T00:00:00+05:30`);
  const end = Date.parse(`${last}T00:00:00+05:30`) + DAY;
  const digits = UNITS.map(([unit]) => countdown.querySelector(`[data-unit="${unit}"]`)!);

  const tick = () => {
    const left = start - Date.now();
    countdown.hidden = Date.now() >= end;
    if (left <= 0) {
      countdown.textContent = begun;
      return;
    }
    UNITS.forEach(([, size, limit], i) => {
      const value = String(Math.floor(left / size) % limit).padStart(2, '0');
      if (digits[i]!.textContent === value) return;
      // A new element each time, so that its arrival is animated.
      const digit = Object.assign(document.createElement('b'), { textContent: value });
      digits[i]!.replaceChildren(digit);
    });
    setTimeout(tick, left % 1000 || 1000);
  };
  tick();
}
