"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import type { ProjectMedia } from "@/types/content";

interface LightboxProps {
  images: ProjectMedia[];
  index: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/**
 * Full-screen image viewer, portaled to document.body so it's never
 * clipped by an ancestor's transform (e.g. ProjectGallery's tilt effect).
 */
export function Lightbox({ images, index, onClose, onNavigate }: LightboxProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const media = images[index];

  // Lock background scroll while the lightbox is mounted.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Escape closes; arrow keys navigate (when there's more than one image).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (images.length > 1 && e.key === "ArrowLeft") {
        onNavigate((index - 1 + images.length) % images.length);
      }
      if (images.length > 1 && e.key === "ArrowRight") {
        onNavigate((index + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, images.length, onClose, onNavigate]);

  // Fade the backdrop and scale+fade the image in — re-runs on every
  // index change too, giving prev/next a small crossfade.
  useGSAP(
    () => {
      if (prefersReduced()) {
        gsap.set(backdropRef.current, { opacity: 1 });
        gsap.set(imageRef.current, { opacity: 1, scale: 1 });
        return;
      }
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(
        imageRef.current,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }
      );
    },
    { dependencies: [index], scope: backdropRef }
  );

  return createPortal(
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-ink/90 p-8"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-paper text-xl text-paper"
      >
        ✕
      </button>

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((index - 1 + images.length) % images.length);
          }}
          aria-label="Previous image"
          className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-paper text-2xl text-paper md:left-8"
        >
          ←
        </button>
      )}

      <div ref={imageRef} className="relative h-[80vh] w-[min(1100px,90vw)]" onClick={(e) => e.stopPropagation()}>
        {media.src ? (
          <Image src={media.src} alt={media.alt} fill className="object-contain" sizes="90vw" />
        ) : (
          <div className={`h-full w-full ${media.dark ? "stripe-ink" : "stripe-paper"}`} />
        )}
      </div>

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((index + 1) % images.length);
          }}
          aria-label="Next image"
          className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-paper text-2xl text-paper md:right-8"
        >
          →
        </button>
      )}
    </div>,
    document.body
  );
}
