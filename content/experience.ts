import type { Milestone } from "@/types/content";

// Drop a snapshot into /public/images and set `photo` on any entry below
// to show it alongside that point in the timeline.
export const experience: Milestone[] = [
  {
    id: "2022",
    period: "2022",
    body: "Started my journey in Information Technology and discovered a passion for front-end development and UI design.",
    dot: "lime",
    photo: { src: "/images/miniproject.png", alt: "2022" },
  },
  {
    id: "2024",
    period: "2024",
    body: "Worked on academic and personal projects — strengthening React, Flutter, responsive web design and modern development workflows.",
    dot: "ink",
    // photo: { src: "/images/2024.jpg", alt: "2024" },
  },
  {
    id: "2024-2025",
    period: "2024 — 2025",
    badge: "Frontend Intern",
    body: "Contributed to enterprise web applications — ERP systems and SCG's Online Contract Management System — focused on UI implementation, responsive interfaces and UX improvements.",
    dot: "pink",
    // photo: { src: "/images/intern.jpg", alt: "Frontend Intern" },
  },
  {
    id: "2025",
    period: "2025",
    body: "Built multilingual mobile apps, enterprise dashboards and interactive web platforms — expanding into TypeScript, API integration and scalable frontend architecture.",
    dot: "ink",
    // photo: { src: "/images/2025.jpg", alt: "2025" },
  },
  {
    id: "present",
    period: "Present",
    body: "Building modern SaaS products, experimenting with creative web tech, and pushing GSAP-powered animation to craft engaging digital experiences.",
    dot: "lime",
    current: true,
    // photo: { src: "/images/present.jpg", alt: "Present" },
  },
];
