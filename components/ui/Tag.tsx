import type { TagVariant } from "@/types/content";

const VARIANTS: Record<TagVariant, string> = {
  outline: "border-current",
  lime: "bg-lime text-ink border-lime font-semibold",
  pink: "bg-pink text-ink border-pink font-semibold",
  dashed: "border-dashed border-current opacity-80",
};

interface TagProps {
  label: string;
  variant?: TagVariant;
  className?: string;
  /** Marks the tag for the staggered pop animation (Skills section). */
  animated?: boolean;
}

/** Pill used for skill badges. */
export function Tag({ label, variant = "outline", className = "", animated }: TagProps) {
  return (
    <span
      {...(animated ? { "data-tag": "" } : {})}
      className={`inline-block rounded-full border-[1.5px] px-5 py-[11px] text-[15px] font-medium ${VARIANTS[variant]} ${className}`}
    >
      {label}
    </span>
  );
}
