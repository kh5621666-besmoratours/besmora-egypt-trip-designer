import { useState } from "react";
import {
  createFileRoute,
  Link,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { ArrowLeft, Check, Clock, MapPin, Plane, Car, X } from "lucide-react";
import { TopBar } from "@/components/trip/TopBar";
import { QuoteDialog } from "@/components/trip/QuoteDialog";
import { DICTS } from "@/lib/i18n";
import { EMPTY_CHAT_DETAILS } from "@/lib/trip";
import { TOUR_PHOTO_URL } from "@/lib/tour-photos";
import { findTour, plannerSelectionForTour } from "@/lib/tours";

export const Route = createFileRoute("/tours/$slug")({
  loader: ({ params }) => {
    const tour = findTour(params.slug);
    if (!tour) throw notFound();
    return { tour };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Tour | Besmora Tours Global USA" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.tour.title} | Besmora Tours Global USA`;
    const description = loaderData.tour.summary;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: `/tours/${params.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `/tours/${params.slug}` }],
    };
  },
  component: TourPage,
  notFoundComponent: TourNotFound,
  errorComponent: TourError,
});

const primaryBtn =
  "inline-flex w-full items-center justify-center rounded-lg bg-gold-bar px-4 py-3.5 text-center text-base font-bold tracking-wide text-navy shadow-card transition-transform hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy active:scale-[0.99] sm:text-lg";

function BackLink() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1.5 rounded-md border border-gold bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-accent"
    >
      <ArrowLeft className="size-4" /> Back to Trip Designer
    </Link>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <TopBar t={DICTS.en} />
      {children}
    </div>
  );
}

function TourNotFound() {
  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-3 py-10 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold">Tour not found</h1>
        <p className="mt-2 mb-5 text-muted-foreground">We couldn't find that tour.</p>
        <BackLink />
      </main>
    </Shell>
  );
}

function TourError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-3 py-10 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold">This tour didn't load</h1>
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-4 rounded-md bg-navy px-4 py-2 text-sm font-medium text-cream"
        >
          Try again
        </button>
      </main>
    </Shell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-gold bg-card shadow-card">
      <h2 className="bg-gold-bar px-3 py-2 text-[15px] font-medium tracking-wide text-navy uppercase sm:px-4 sm:text-lg">
        {title}
      </h2>
      <div className="p-3 sm:p-5">{children}</div>
    </section>
  );
}

function TourPage() {
  const { tour } = Route.useLoaderData();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const inPlanner = plannerSelectionForTour(tour.slug) !== null;
  const TransportIcon = tour.transport === "Private Overland" ? Car : Plane;

  const bookButton = inPlanner ? (
    <Link to="/" search={{ tour: tour.slug }} className={primaryBtn}>
      BOOK THIS TOUR / REQUEST CUSTOM QUOTE
    </Link>
  ) : (
    <button type="button" onClick={() => setInquiryOpen(true)} className={primaryBtn}>
      BOOK THIS TOUR / REQUEST CUSTOM QUOTE
    </button>
  );

  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-3 pt-3 pb-10 sm:px-6">
        <BackLink />

        <header className="relative mt-3 overflow-hidden rounded-2xl border border-gold shadow-card">
          <img
            src={TOUR_PHOTO_URL[tour.photo]}
            alt={tour.photoAlt}
            fetchPriority="high"
            className="h-64 w-full object-cover sm:h-80"
          />
          <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/60 to-navy/10" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-cream sm:p-6">
            <p className="text-xs font-medium tracking-widest text-gold-soft uppercase">
              {tour.group}
            </p>
            <h1 className="mt-1 font-display text-2xl leading-tight font-bold sm:text-4xl">
              {tour.title}
            </h1>
            <p className="mt-0.5 text-sm text-cream/90 sm:text-base">({tour.subtitle})</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-navy">
                <Clock className="size-3.5" /> {tour.duration}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-navy">
                <TransportIcon className="size-3.5" /> {tour.transport}
              </span>
            </div>
          </div>
        </header>

        <div className="mt-4 space-y-3 sm:space-y-4">
          <Section title="Tour Overview">
            <div className="space-y-3 text-[15px] leading-relaxed">
              {tour.overview.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-sm font-medium">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold-deep" />
              {tour.places.join(" · ")}
            </p>
          </Section>

          <Section title="Day-by-Day Itinerary">
            <ol className="space-y-4">
              {tour.itinerary.map((s) => (
                <li key={s.label + s.title} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                  <span className="self-start rounded-md bg-navy px-2 py-1 text-center text-xs font-bold text-gold-soft">
                    {s.label}
                  </span>
                  <div className="min-w-0 border-s-2 border-gold ps-3">
                    <h3 className="font-display text-base font-bold">{s.title}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="What's Included / Excluded">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 font-display font-bold">Included</h3>
                <ul className="space-y-1.5 text-sm">
                  {tour.included.map((i) => (
                    <li key={i} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold-deep" strokeWidth={3} />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 font-display font-bold">Excluded</h3>
                <ul className="space-y-1.5 text-sm">
                  {tour.excluded.map((i) => (
                    <li key={i} className="flex gap-2">
                      <X className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={3} />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>
        </div>

        <div className="mt-4 text-center">
          {bookButton}
          <p className="mt-2 text-xs font-medium sm:text-sm">{DICTS.en.swift}</p>
          <div className="mt-4">
            <BackLink />
          </div>
        </div>
      </main>

      {!inPlanner && (
        <QuoteDialog
          open={inquiryOpen}
          onOpenChange={setInquiryOpen}
          t={DICTS.en}
          summary={{ dates: "", guests: "", destinations: tour.places, preferences: [] }}
          payload={{
            destination: tour.title,
            addons: [],
            travelDate: null,
            adults: 1,
            children: 0,
            chatDetails: EMPTY_CHAT_DETAILS,
            language: "en",
          }}
        />
      )}
    </Shell>
  );
}
