"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useGSAP, gsap, prefersReduced, finePointer } from "@/lib/gsap";
import { SplitText } from "@/components/ui/SplitText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useParallax } from "@/hooks/useParallax";
import { profile } from "@/content/profile";

export function Hero() {
  const scope = useRef<HTMLElement>(null);
  const blob = useRef<HTMLDivElement>(null);

  useParallax(blob, 0.25);

  // Coordinated intro timeline (name mask reveal → eyebrow/sub/cta → floats).
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const inners = scope.current?.querySelectorAll("[data-hero-name] .split-inner");
      if (inners?.length) gsap.set(inners, { yPercent: 120 });
      gsap.set("[data-fade]", { opacity: 0, y: 18 });
      gsap.set("[data-float]", { opacity: 0, scale: 0.72 });

      const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.15 });
      if (inners?.length) tl.to(inners, { yPercent: 0, duration: 1.1, stagger: 0.045 }, 0);
      tl.to("[data-fade]", { opacity: 1, y: 0, duration: 0.75, stagger: 0.14 }, 0.4).to(
        "[data-float]",
        { opacity: 1, scale: 1, duration: 0.9, stagger: 0.09, ease: "back.out(1.6)" },
        0.5
      );
    },
    { scope }
  );

  // Mouse parallax on the floating collage pieces.
  useEffect(() => {
    const el = scope.current;
    if (!el || !finePointer() || prefersReduced()) return;
    const floats = Array.from(el.querySelectorAll<HTMLElement>("[data-float]"));
    const setters = floats.map((f) => ({
      x: gsap.quickTo(f, "x", { duration: 0.7, ease: "power3" }),
      y: gsap.quickTo(f, "y", { duration: 0.7, ease: "power3" }),
      d: parseFloat(f.dataset.depth || "1"),
    }));
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = (e.clientX - r.left) / r.width - 0.5;
      const cy = (e.clientY - r.top) / r.height - 0.5;
      setters.forEach((s) => {
        s.x(cx * 34 * s.d);
        s.y(cy * 34 * s.d);
      });
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <section
      id="hero"
      ref={scope}
      className="relative flex min-h-screen flex-col justify-center px-[min(48px,6vw)] pb-20 pt-[120px] scroll-mt-[90px]"
    >
      {/* soft accent blob */}
      <div
        ref={blob}
        aria-hidden
        className="pointer-events-none absolute right-[8%] top-[14%] h-[340px] w-[340px] rounded-full opacity-[0.16] blur-[6px]"
        style={{ background: "radial-gradient(circle at 30% 30%, #ff5da2, #ff5da2 40%, transparent 72%)" }}
      />

      <div className="relative w-full shell">
        <div
          data-fade
          className="mb-6 flex items-center gap-[14px] text-[13px] font-semibold uppercase tracking-[0.14em] text-ink/75"
        >
          <span className="inline-block h-px w-11 bg-ink" />
          Portfolio — {profile.year} · {profile.location}
        </div>

        <h1
          data-hero-name
          className="m-0 font-display text-display font-semibold uppercase"
        >
          <SplitText as="span" text={profile.firstName} animate={false} className="block" />
          <span className="block">
            <span className="split-mask mr-[0.24em] inline-block overflow-hidden align-top pb-[0.14em]">
              <span className="split-inner inline-block will-change-transform">
                {profile.lastName}
                <span className="font-serif normal-case italic font-normal tracking-normal">
                  {profile.lastNameTail}
                </span>
              </span>
            </span>
            <span className="split-mask inline-block overflow-hidden align-top pb-[0.14em]">
              <span
                className="split-inner inline-block text-lime will-change-transform"
                style={{ WebkitTextStroke: "1.5px #0f0f10" }}
              >
                ✦
              </span>
            </span>
          </span>
        </h1>

        <div className="mt-[38px] flex flex-wrap items-end gap-8">
          <div className="max-w-[520px]">
            <p data-fade className="text-[clamp(17px,1.4vw,21px)] leading-[1.5] text-inkbody">
              <strong className="font-semibold">{profile.role}</strong>{" "}
              {profile.intro.replace(profile.role, "").replace(/^\s*/, "")}{" "}
              <span className="font-serif italic">{profile.introAccent}</span>
            </p>
            <div data-fade className="mt-[30px] flex flex-wrap gap-[14px]">
              <MagneticButton
                href="#projects"
                className="gap-[10px] rounded-full border-[1.5px] border-ink bg-lime px-[26px] py-[15px] text-[15px] font-semibold text-ink shadow-cta"
              >
                View Projects <span className="text-[17px]">↘</span>
              </MagneticButton>
              <MagneticButton
                href="#contact"
                className="gap-[10px] rounded-full border-[1.5px] border-ink px-[26px] py-[15px] text-[15px] font-semibold text-ink"
              >
                Get in touch
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>

      {/* floating collage */}
      <div
        data-float
        data-depth="1.4"
        className={`absolute right-[6%] top-[16%] z-[5] h-[270px] w-[210px] overflow-hidden border-[1.5px] border-ink [rotate:6deg] ${
          profile.photo ? "" : "stripe-paper"
        }`}
        style={{ boxShadow: "8px 12px 30px rgba(15,15,16,0.18)" }}
      >
        {profile.photo ? (
          <Image
            src={profile.photo.src}
            alt={profile.photo.alt}
            fill
            className="object-cover"
            sizes="210px"
          />
        ) : (
          <>
            <div className="absolute left-1/2 top-[-14px] h-[26px] w-[110px] -translate-x-1/2 bg-white/50" />
            <span className="absolute bottom-[10px] left-[10px] bg-ink px-[7px] py-[3px] font-mono text-[10px] tracking-[0.08em] text-paper">
              PORTRAIT.JPG
            </span>
          </>
        )}
      </div>

      <div
        data-float
        data-depth="2.2"
        className="absolute right-[20%] top-[42%] z-[6] hidden h-[120px] w-[120px] place-items-center rounded-full border-[1.5px] border-ink bg-pink text-center shadow-hard [rotate:-8deg] md:grid"
      >
        <span className="font-display text-[13px] font-semibold leading-[1.1] text-ink">
          OPEN TO
          <br />
          WORK ↗
        </span>
      </div>

      <div
        data-float
        data-depth="0.9"
        className="absolute bottom-[12%] right-[30%] z-[4] hidden h-[100px] w-[150px] place-items-center border-[1.5px] border-ink bg-ink text-paper [box-shadow:6px_6px_0_#c6ff4a] [rotate:-5deg] md:grid"
      >
        <span className="font-display text-[15px] font-semibold">since &apos;22</span>
      </div>

      <div
        data-float
        data-depth="3"
        className="absolute left-[8%] top-[30%] z-[3] hidden animate-spin360 text-[64px] text-pink md:block"
      >
        ✦
      </div>

      <div className="absolute bottom-[26px] left-[min(48px,6vw)] flex items-center gap-[10px] text-[12px] uppercase tracking-[0.12em] text-ink/60">
        <span className="inline-block h-[34px] w-px bg-ink" /> Scroll to explore
      </div>
    </section>
  );
}
