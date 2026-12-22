/** full: everything. lite: fewer particles (phones, low power). static: plain page, no motion. */
export type Tier = "full" | "lite" | "static";

function detectTier(): Tier {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  // Very short viewports can't fit a pinned screen, so they scroll normally.
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.innerHeight < 560 ||
    // Only asks whether the API exists: creating a test context costs hundreds of ms.
    // If the real one fails, the headings simply stay as text.
    !window.WebGL2RenderingContext
  ) {
    return "static";
  }
  const lite =
    window.matchMedia("(pointer: coarse)").matches ||
    window.innerWidth < 768 ||
    nav.connection?.saveData ||
    nav.connection?.effectiveType === "2g" ||
    (nav.deviceMemory ?? 8) <= 4 ||
    navigator.hardwareConcurrency <= 4;
  return lite ? "lite" : "full";
}

export const tier: Tier = detectTier();
