import type { SkillGroup } from "@/types/content";

export const skills: SkillGroup[] = [
  {
    title: "Front-End",
    items: [
      { label: "React" },
      { label: "Next.js", variant: "lime" },
      { label: "TypeScript" },
      { label: "Tailwind CSS" },
      { label: "Flutter" },
      { label: "Responsive UI" },
    ],
  },
  {
    title: "Motion & Tools",
    items: [
      { label: "GSAP", variant: "pink" },
      { label: "Framer Motion" },
      { label: "Figma" },
      { label: "Git" },
      { label: "REST API" },
    ],
  },
  {
    title: "Backend & Exploring",
    items: [
      { label: "PostgreSQL" },
      { label: "Firebase" },
      { label: "Luau / Roblox" },
      { label: "SaaS Products", variant: "dashed" },
    ],
  },
];
