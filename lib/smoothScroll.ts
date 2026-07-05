import type Lenis from "lenis";

// Small module-level store so non-provider components (e.g. Nav) can trigger
// smooth scrolls without prop-drilling the Lenis instance.
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

/** Smooth-scroll to an element by id/selector, with a header offset. */
export function scrollToId(selector: string, offset = -70) {
  const el = document.querySelector(selector);
  if (!el) return;
  if (instance) {
    instance.scrollTo(el as HTMLElement, { offset });
  } else {
    const top = el.getBoundingClientRect().top + window.pageYOffset + offset;
    window.scrollTo({ top, behavior: "smooth" });
  }
}
