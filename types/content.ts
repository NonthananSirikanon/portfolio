// Shared content types. Editing the portfolio = editing the arrays in /content,
// which are all typed against these interfaces.

export type Accent = "lime" | "pink" | "ink";
export type ProjectStatus = "in-progress" | "shipped" | "archived";
export type TagVariant = "outline" | "lime" | "pink" | "dashed";

export interface SocialLink {
  label: string;
  href: string;
}

export interface Photo {
  src: string; // drop the image in /public/images and point this at it, e.g. "/images/me.jpg"
  alt: string;
}

export interface Profile {
  name: string;
  firstName: string;
  lastName: string; // rendered with an italic serif tail, e.g. "SIRIKA" + "non"
  lastNameTail: string;
  role: string;
  location: string;
  year: string;
  available: boolean;
  intro: string; // plain sentence
  introAccent: string; // trailing italic phrase
  about: { hello: string; body: string; accentBody: string };
  photo?: Photo; // your portrait — shown in the About section (and Hero, if set)
  email: string;
  phone: string;
  socials: SocialLink[];
  stats: { value: string; label: string; dark?: boolean }[];
}

export interface ProjectMedia {
  src?: string; // drop a real screenshot in /public/images and set this
  label: string; // placeholder caption shown until src is set
  alt: string;
  dark?: boolean; // dark stripe fill (matches prototype rows 2 & 4)
}

export interface Project {
  id: string;
  index: string; // "01"
  title: string;
  description: string;
  tech: string[];
  href?: string;
  status?: ProjectStatus;
  media: ProjectMedia[]; // 1–4 items, back-to-front order (last item is the top/front card)
  accent: Accent; // drives the hard offset-shadow color
  rotate: number; // base tilt in deg
}

export interface SkillGroup {
  title: string;
  items: { label: string; variant?: TagVariant }[];
}

export interface Milestone {
  id: string;
  period: string; // "2024 — 2025"
  badge?: string; // "Frontend Intern"
  body: string;
  dot: Accent;
  current?: boolean; // Present → bobbing dot
  photo?: Photo; // optional snapshot for this point in the timeline
}
