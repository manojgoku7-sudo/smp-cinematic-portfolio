import type Lenis from "lenis";

declare global {
  interface Window {
    __portfolioLenis?: Lenis;
  }
}

/** Leaves wheel and touch scrolling to the native browser compositor thread so scrolling never stutters or gets stuck. */
export default function SmoothScroll() {
  return null;
}

