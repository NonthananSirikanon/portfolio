import { SplitText } from "@/components/ui/SplitText";
import { ProjectRow } from "@/components/sections/ProjectRow";
import { projects } from "@/content/projects";

export function Projects() {
  return (
    <section
      id="projects"
      className="relative px-[min(48px,6vw)] py-[clamp(90px,13vh,170px)] scroll-mt-[90px]"
    >
      <div className="shell">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-[14px] font-mono text-[13px] tracking-[0.1em] opacity-60">
              (03) — SELECTED WORK
            </div>
            <SplitText
              as="h2"
              text="Things I've built."
              italicWord="built"
              className="block font-display text-h2 font-semibold"
            />
          </div>
        </div>

        {/* perspective enables the per-row 3D tilt */}
        <div style={{ perspective: "1200px" }}>
          {projects.map((p, i) => (
            <ProjectRow key={p.id} project={p} isLast={i === projects.length - 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
