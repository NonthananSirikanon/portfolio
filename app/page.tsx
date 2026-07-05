import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Grain } from "@/components/layout/Grain";
import { Nav } from "@/components/layout/Nav";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";

/** One-page composition — order mirrors the approved prototype. */
export default function Page() {
  return (
    <SmoothScroll>
      <Grain />
      <Nav />
      <main className="relative overflow-hidden bg-paper text-ink">
        <Hero />
        <Marquee
          items={["Front-End Developer", "UI Engineer", "Creative Dev", "Motion"]}
          dir="left"
          theme="ink"
        />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
    </SmoothScroll>
  );
}
