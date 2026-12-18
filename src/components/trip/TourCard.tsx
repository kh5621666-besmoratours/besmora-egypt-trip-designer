import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { TOUR_PHOTO_URL } from "@/lib/tour-photos";
import type { Tour } from "@/lib/tours";

export function TourCard({ tour }: { tour: Tour }) {
  return (
    <Link
      to="/tours/$slug"
      params={{ slug: tour.slug }}
      className="group flex flex-col overflow-hidden rounded-xl border border-gold bg-card shadow-card outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="relative block overflow-hidden">
        <img
          src={TOUR_PHOTO_URL[tour.photo]}
          alt={tour.photoAlt}
          loading="lazy"
          className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-2 left-2 rounded-full bg-navy px-2.5 py-0.5 text-[11px] font-medium text-gold-soft">
          {tour.duration} · {tour.transport}
        </span>
      </span>
      <span className="flex flex-1 flex-col p-3">
        <span className="font-display text-base leading-snug font-bold">{tour.title}</span>
        <span className="mt-1 flex-1 text-sm text-muted-foreground">{tour.summary}</span>
        <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-gold-deep">
          View tour{" "}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}
