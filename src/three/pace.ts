/** How much of the full picture is drawn. 1 and 1 is everything. */
export interface Quality {
  resolution: number;
  particles: number;
}

/** A typical frame longer than this (about 45 a second) is one the eye notices. */
const SLOW_MS = 22;

/** What to give up, in order: sharpness is missed less than particles are. */
const CUTS: Partial<Quality>[] = [{ resolution: 0.8 }, { resolution: 0.64 }, { particles: 0.7 }, { particles: 0.5 }];

/**
 * Watches real frame times and lowers the quality only for a device that keeps falling behind.
 * A cut that doesn't speed things up is undone, so a screen that is merely capped at 30 a second
 * (a phone saving power, say) ends up with the full picture again.
 */
export function createPace(apply: (quality: Quality) => void) {
  let quality: Quality = { resolution: 1, particles: 1 };
  let trial: { was: number; before: Quality } | undefined;
  let frames: number[] = [];
  let since = 0;
  let last = 0;
  let slow = 0;
  let next = 0;

  const use = (value: Quality) => {
    quality = value;
    apply(value);
  };

  return function frame(now: number) {
    if (last) frames.push(now - last);
    else since = now;
    last = now;
    if (frames.length < 12 || now - since < 1000) return;

    // The middle one, so a single hitch or a switch of tabs doesn't count.
    const typical = frames.sort((a, b) => a - b)[frames.length >> 1];
    frames = [];
    since = now;

    if (trial && typical > trial.was * 0.93) use(trial.before);
    trial = undefined;
    slow = typical > SLOW_MS ? slow + 1 : 0;
    // Two slow seconds in a row before the first cut.
    if (slow < 2 || next === CUTS.length) return;
    trial = { was: typical, before: quality };
    use({ ...quality, ...CUTS[next++] });
  };
}
