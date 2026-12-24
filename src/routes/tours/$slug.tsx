import { useState, type ReactNode } from "react";
import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Clock, MapPin, Pause, Plane, Play, Car, Ship, X } from "lucide-react";
import { TopBar } from "@/components/trip/TopBar";
import { Gallery, useAutoplay } from "@/components/trip/Gallery";
import { QuoteDialog } from "@/components/trip/QuoteDialog";
import { useLang } from "@/components/LangProvider";
import { catalogQuery } from "@/lib/catalog";
import { formatUsd } from "@/lib/pricing";
import { findTour, liveTour, plannerSelectionForTour } from "@/lib/tours";

export const Route = createFileRoute("/tours/$slug")({
  loader: async ({ params, context }) => {
    const tour = findTour(params.slug);
    if (!tour) throw notFound();
    await context.queryClient.ensureQueryData(catalogQuery);
    return { title: tour.title, summary: tour.summary };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return { meta: [{ title: "Tour | Besmora Tours Global USA" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} | Besmora Tours Global USA`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.summary },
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
  const { t } = useLang();
  return (
    <Link to="/" className="inline-flex items-center gap-1.5 rounded-md border border-gold bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-accent">
      <ArrowLeft className="size-4 rtl:-scale-x-100" /> {t.back}
    </Link>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      {children}
    </div>
  );
}

function TourNotFound() {
  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-3 py-10 text-center sm:px-6">
        <h1 className="mb-5 font-display text-2xl font-bold">Tour not found</h1>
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-gold bg-card shadow-card">
      <h2 className="bg-gold-bar px-3 py-2 text-[15px] font-medium tracking-wide text-navy uppercase sm:px-4 sm:text-lg">{title}</h2>
      <div className="p-3 sm:p-5">{children}</div>
    </section>
  );
}

function TourPage() {
  const { slug } = Route.useParams();
  const { t, lang } = useLang();
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [playing, togglePlaying] = useAutoplay();
  const base = findTour(slug);
  if (!base) return <TourNotFound />;
  const tour = liveTour(base, catalog);
  const inPlanner = plannerSelectionForTour(tour.slug) !== null;
  const TransportIcon = tour.transportKey === "trOverland" ? Car : tour.transportKey === "trCruise" ? Ship : Plane;
  const price = (n: number | null) => (n === null ? t.onRequest : formatUsd(n));

  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-3 pt-3 pb-10 sm:px-6">
        <BackLink />

        <header className="relative mt-3 overflow-hidden rounded-2xl border border-gold shadow-card">
          <Gallery images={tour.gallery} alt={tour.photoAlt} playing={playing} eager className="h-64 sm:h-80" />
          <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/60 to-navy/10" />
          <button
            type="button"
            onClick={togglePlaying}
            aria-label={playing ? t.pause : t.play}
            className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full bg-navy/70 text-cream"
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <div className="absolute inset-x-0 bottom-0 p-4 text-cream sm:p-6">
            <h1 className="font-display text-2xl leading-tight font-bold sm:text-4xl">{t[tour.titleKey]}</h1>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-navy">
                <Clock className="size-3.5" /> {t[tour.durationKey]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-navy">
                <TransportIcon className="size-3.5" /> {t[tour.transportKey]}
              </span>
            </div>
          </div>
        </header>

        <div className="mt-4 space-y-3 sm:space-y-4">
          {tour.rates && (
            <Section title={t.prices}>
              <dl className="grid grid-cols-3 gap-2 text-center">
                {(
                  [
                    [t.adult, t.ageAdult, tour.rates.adult],
                    [t.child, t.ageChild, tour.rates.child],
                    [t.infant, t.ageInfant, tour.rates.infant],
                  ] as const
                ).map(([label, age, n]) => (
                  <div key={label} className="rounded-md border border-gold bg-cream px-1 py-2">
                    <dt className="text-xs font-medium">
                      {label} <span className="block text-muted-foreground">({age})</span>
                    </dt>
                    <dd className="mt-1 font-display text-lg font-bold">{price(n)}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          )}

          {lang !== "en" && <p className="text-center text-xs text-muted-foreground">{t.englishOnly}</p>}

          <div dir="ltr" lang="en" className="space-y-3 sm:space-y-4">
            <Section title={t.overview}>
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

            <Section title={t.itinerary}>
              <ol className="space-y-4">
                {tour.itinerary.map((s, i) => (
                  <li key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                    <span className="self-start rounded-md bg-navy px-2 py-1 text-center text-xs font-bold text-gold-soft">{s.label}</span>
                    <div className="min-w-0 border-l-2 border-gold pl-3">
                      <h3 className="font-display text-base font-bold">{s.title}</h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>

            <Section title={t.inclExcl}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="mb-2 font-display font-bold">{t.included}</h3>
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
                  <h3 className="mb-2 font-display font-bold">{t.excluded}</h3>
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
        </div>

        <div className="mt-4 text-center">
          {inPlanner ? (
            <Link to="/" search={{ tour: tour.slug }} className={primaryBtn}>
              {t.bookTour}
            </Link>
          ) : (
            <button type="button" onClick={() => setInquiryOpen(true)} className={primaryBtn}>
              {t.bookTour}
            </button>
          )}
          <p className="mt-2 text-xs font-medium sm:text-sm">{t.payNote}</p>
          <div className="mt-4">
            <BackLink />
          </div>
        </div>
      </main>

      {!inPlanner && (
        <QuoteDialog
          open={inquiryOpen}
          onOpenChange={setInquiryOpen}
          tours={[tour]}
          travelDate={null}
          guests={{ adults: 2, children: 0, infants: 0 }}
          askGuests
        />
      )}
    </Shell>
  );
}
