import type { Profile } from "@/types/content";

// Drop your portrait into /public/images (e.g. /public/images/me.jpg) and
// set `photo` below to swap the placeholder for your real photo.
export const profile: Profile = {
  name: "Nonthanan Sirikanon",
  firstName: "Nonthanan",
  lastName: "SIRIKA",
  lastNameTail: "non",
  role: "Front-End Developer",
  location: "Surat Thani, TH",
  year: "2026",
  available: true,
  intro:
    "Front-End Developer turning ideas into interactive digital experiences — responsive, high-performance web apps with clean code, thoughtful UI/UX, and animation that",
  introAccent: "actually moves you.",
  about: {
    hello: "hello, I'm Nonthanan Sirikanon",
    body: "I build responsive, high-performance web applications with clean code and thoughtful UI/UX. I care about the small stuff — the easing curve, the hover state, the way a page loads.",
    accentBody:
      "Passionate about modern web tech, creative development, and always leveling up — to make products that are both functional and memorable.",
  },
  email: "nsirikanon@gmail.com",
  phone: "+66 98-069-6264",
  socials: [
    { label: "GitHub", href: "https://github.com/027NonthananSirikanon" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/nonthanan-sirikanon-9622463b4" },
  ],
  stats: [
    { value: "5+", label: "Projects" },
    { value: "3yr", label: "Building", dark: true },
  ],
   photo: { src: "/images/me2.png", alt: "Nonthanan Sirikanon" },
};
