"use client";

import { useRef, type ReactNode } from "react";
import { useMagnetic } from "@/hooks/useMagnetic";

interface MagneticButtonProps {
  href: string;
  children: ReactNode;
  className?: string;
  strength?: number;
  external?: boolean;
  ariaLabel?: string;
}

/**
 * An anchor with magnetic pointer behavior. Use for CTAs, project links,
 * social pills — anything that should pull toward the cursor.
 */
export function MagneticButton({
  href,
  children,
  className = "",
  strength = 0.4,
  external,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref, strength);

  return (
    <a
      ref={ref}
      href={href}
      aria-label={ariaLabel}
      className={`inline-flex items-center will-change-transform ${className}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
