import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Autoplay state shared by galleries; starts after mount unless the visitor prefers reduced motion. */
export function useAutoplay(): [boolean, () => void] {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return [playing, () => setPlaying((p) => !p)];
}

interface Props {
  images: string[];
  alt: string;
  playing: boolean;
  className?: string;
  eager?: boolean;
}

/** Cross-fading photo gallery that moves to the next photo every 5 seconds while playing. */
export function Gallery({ images, alt, playing, className, eager }: Props) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!playing || images.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % images.length), 5000);
    return () => clearInterval(id);
  }, [playing, images.length]);

  return (
    <span className={cn("relative block overflow-hidden bg-muted", className)}>
      {images.map((src, i) => (
        <img
          key={src + i}
          src={src}
          alt={i === 0 ? alt : ""}
          loading={eager && i === 0 ? "eager" : "lazy"}
          {...(eager && i === 0 ? { fetchPriority: "high" as const } : {})}
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity duration-700",
            i === index % images.length ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
    </span>
  );
}
