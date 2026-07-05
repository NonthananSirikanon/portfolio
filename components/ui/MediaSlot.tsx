import Image from "next/image";
import { forwardRef } from "react";
import type { ProjectMedia } from "@/types/content";

interface MediaSlotProps {
  media: ProjectMedia;
  className?: string;
  style?: React.CSSProperties;
  /** Extra classes for the inner fill layer (the element that gets clip-revealed). */
  fillClassName?: string;
  labelClassName?: string;
}

/**
 * A drop-in image slot. Renders a real <Image> when `media.src` is set,
 * otherwise a labeled striped placeholder that matches the prototype.
 * The inner `[data-media-fill]` layer is what parents clip-reveal.
 */
export const MediaSlot = forwardRef<HTMLDivElement, MediaSlotProps>(
  function MediaSlot({ media, className = "", style, fillClassName = "", labelClassName = "" }, ref) {
    const { src, label, alt, dark } = media;
    return (
      <div ref={ref} className={`relative overflow-hidden ${className}`} style={style}>
        <div
          data-media-fill
          className={`absolute inset-0 ${src ? "" : dark ? "stripe-ink" : "stripe-paper"} ${fillClassName}`}
        >
          {src ? (
            <Image src={src} alt={alt} fill className="object-cover" sizes="(max-width: 860px) 92vw, 1280px" />
          ) : null}
        </div>
        <span
          className={`absolute bottom-4 left-4 z-[2] px-[9px] py-[5px] font-mono text-[11px] ${labelClassName}`}
        >
          {label}
        </span>
      </div>
    );
  }
);
