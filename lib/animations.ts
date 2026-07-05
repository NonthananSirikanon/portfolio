import { gsap, ScrollTrigger } from "./gsap";

/**
 * Reusable timeline factories. Components call these from inside `useGSAP`
 * so cleanup is handled automatically. Keeping motion here (not in JSX)
 * keeps the section components declarative and the easings consistent.
 */

export const EASE = {
  out: "power4.out",
  soft: "power3.out",
  pop: "back.out(1.7)",
  float: "back.out(1.6)",
} as const;

/** Mask reveal: word/line inners slide up from below their clip. */
export function wordsReveal(
  inners: Element[] | NodeListOf<Element>,
  opts: { trigger?: Element | null; delay?: number; stagger?: number; duration?: number } = {}
) {
  const { trigger = null, delay = 0, stagger = 0.055, duration = 1 } = opts;
  gsap.set(inners, { yPercent: 120 });
  return gsap.to(inners, {
    yPercent: 0,
    duration,
    stagger,
    delay,
    ease: EASE.out,
    ...(trigger ? { scrollTrigger: { trigger, start: "top 88%" } } : {}),
  });
}

/** Generic fade-up on scroll (cards, paragraphs, rows). */
export function fadeUp(
  targets: Element[] | NodeListOf<Element> | Element,
  opts: { trigger?: Element | null; delay?: number; stagger?: number; y?: number } = {}
) {
  const { trigger = null, delay = 0, stagger = 0.1, y = 54 } = opts;
  gsap.set(targets, { opacity: 0, y });
  return gsap.to(targets, {
    opacity: 1,
    y: 0,
    duration: 0.9,
    stagger,
    delay,
    ease: EASE.soft,
    ...(trigger ? { scrollTrigger: { trigger, start: "top 88%" } } : {}),
  });
}

/** Staggered pop for pill tags. */
export function tagPop(targets: Element[] | NodeListOf<Element>, trigger: Element) {
  gsap.set(targets, { opacity: 0, scale: 0.8, y: 12 });
  return ScrollTrigger.batch(targets as Element[], {
    start: "top 90%",
    onEnter: (els) =>
      gsap.to(els, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.05,
        ease: EASE.pop,
        overwrite: true,
      }),
  });
}

/** Clip-path reveal for images (bottom → top). */
export function clipReveal(el: Element, trigger?: Element) {
  return gsap.fromTo(
    el,
    { clipPath: "inset(100% 0% 0% 0%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.1,
      ease: EASE.soft,
      scrollTrigger: { trigger: trigger ?? el, start: "top 85%" },
    }
  );
}

/** Scrubbed vertical parallax. */
export function parallax(el: Element, speed = 0.2) {
  return gsap.to(el, {
    yPercent: -speed * 100,
    ease: "none",
    scrollTrigger: {
      trigger: (el as HTMLElement).closest("section") ?? el,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });
}

/** Draw a timeline rail as it scrolls through the section. */
export function drawLine(el: Element, trigger: Element) {
  return gsap.fromTo(
    el,
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger, start: "top 60%", end: "bottom 80%", scrub: true },
    }
  );
}
