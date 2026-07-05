import { SplitText } from "@/components/ui/SplitText";
import { Reveal } from "@/components/ui/Reveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Marquee } from "@/components/sections/Marquee";
import { profile } from "@/content/profile";

export function Contact() {
  return (
    <section id="contact" className="relative px-[min(48px,6vw)] pt-[clamp(90px,13vh,170px)] scroll-mt-[90px]">
      <div className="shell text-center">
        <div className="mb-[26px] font-mono text-[13px] tracking-[0.1em] opacity-60">
          (05) — LET&apos;S BUILD SOMETHING
        </div>

        <SplitText
          as="h2"
          text="LET'S talk."
          italicWord="talk"
          className="block font-display text-contact font-semibold"
        />

        <Reveal className="mt-11 flex justify-center">
          <MagneticButton
            href={`mailto:${profile.email}`}
            className="gap-3 rounded-full border-[1.5px] border-ink bg-lime px-10 py-5 font-display text-[clamp(18px,2vw,26px)] font-semibold text-ink shadow-cta-lg"
          >
            {profile.email} <span>↗</span>
          </MagneticButton>
        </Reveal>

        <Reveal className="mt-14 flex flex-wrap justify-center gap-[14px]">
          {profile.socials.map((s) => (
            <MagneticButton
              key={s.label}
              href={s.href}
              external
              className="rounded-full border-[1.5px] border-ink px-6 py-[13px] text-[15px] font-semibold"
            >
              {s.label} ↗
            </MagneticButton>
          ))}
          <MagneticButton
            href={`tel:${profile.phone.replace(/\s/g, "")}`}
            className="rounded-full border-[1.5px] border-ink px-6 py-[13px] text-[15px] font-semibold"
          >
            {profile.phone}
          </MagneticButton>
          <span className="rounded-full border-[1.5px] border-dashed border-ink px-6 py-[13px] text-[15px] font-semibold opacity-70">
            {profile.location} 📍
          </span>
        </Reveal>
      </div>

      <div className="mt-[clamp(70px,10vh,130px)]">
        <Marquee
          items={["Available for work", profile.name, profile.role]}
          dir="right"
          theme="paper"
        />
      </div>

      <div className="p-[26px] text-center text-[13px] opacity-55">
        © {profile.year} {profile.name} — Designed &amp; built with care.
      </div>
    </section>
  );
}
