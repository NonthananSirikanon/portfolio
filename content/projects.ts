import type { Project } from "@/types/content";

// Drop real screenshots into /public/images and set `media[n].src` to swap
// the striped placeholders for actual images. Each project supports 1–4
// images — add more objects to the array (up to 4) to show a tilted
// Polaroid-style stack that fans out on hover/tap. Example with 3 images:
//
// media: [
//   { label: "SHOT_1.PNG", alt: "..." },
//   { label: "SHOT_2.PNG", alt: "..." },
//   { label: "SHOT_3.PNG", alt: "..." },
// ],
export const projects: Project[] = [
  {
    id: "feedback-widget",
    index: "01",
    title: "Website Feedback Widget",
    description:
      "A visual feedback platform that lets teams leave comments directly on live websites — streamlining design reviews and collaboration.",
    tech: ["Next.js", "TypeScript", "Tailwind", "PostgreSQL"],
    href: "#",
    status: "in-progress",
    media: [{ label: "SAAS_SCREENSHOT.PNG", alt: "Website Feedback Widget UI" }],
    accent: "ink",
    rotate: -0.6,
  },
  {
    id: "contract",
    index: "02",
    title: "Online Contract Management",
    description:
      "An internal e-contract platform for SCG — creating, managing and tracking recurring contracts through a modern, responsive interface.",
    tech: ["React", "TypeScript", "REST API"],
    href: "#",
    media: [{ label: "CONTRACT_UI.PNG", alt: "Contract management UI", dark: true }],
    accent: "pink",
    rotate: 0.7,
  },
  {
    id: "erp",
    index: "03",
    title: "ERP Dashboard Redesign",
    description:
      "Redesigned the UI/UX of an enterprise ERP system — improving usability, responsive layouts and the overall user experience.",
    tech: ["React", "TypeScript", "Figma"],
    href: "#",
    media: [{ label: "DASHBOARD.PNG", alt: "ERP dashboard UI" }],
    accent: "lime",
    rotate: -0.5,
  },
  {
    id: "thailand-headlines",
    index: "04",
    title: "Thailand Headlines App",
    description:
      "Multilingual mobile interfaces for delivering news content — with a focus on performance and a smooth reading experience.",
    tech: ["Flutter", "Firebase"],
    href: "#",
    media: [{ label: "MOBILE_APP.PNG", alt: "Thailand Headlines mobile app", dark: true }],
    accent: "pink",
    rotate: 0.6,
  },
  {
    id: "roblox-siam-conquest",
    index: "05",
    title: "Roblox Siam Conquest",
    description:
      "A strategy card game on Roblox — custom gameplay systems, UI, animations and a modular architecture.",
    tech: ["Roblox Studio", "Luau", "Rojo"],
    href: "#",
    media: [{ label: "GAME_CAPTURE.PNG", alt: "Roblox Siam Conquest gameplay" }],
    accent: "lime",
    rotate: -0.7,
  },
];
