import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowRight, CalendarDays, ChevronDown, Check, Pause, Play } from "lucide-react";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLang } from "@/components/LangProvider";
import { catalogQuery } from "@/lib/catalog";
import { formatUsd, priceTrip } from "@/lib/pricing";
import { CARD_TOUR, TOURS, liveTour, plannerSelectionForTour, type LiveTour } from "@/lib/tours";
import { ADDONS, DESTINATIONS, EMPTY_CHAT_DETAILS, buildTripSummary, type AddonId, type ChatDetails, type DestinationId } from "@/lib/trip";
import { cn } from "@/lib/utils";
import { TopBar } from "./TopBar";
import { Concierge } from "./Concierge";
import { Gallery, useAutoplay } from "./Gallery";
import { QuoteDialog } from "./QuoteDialog";
import logo from "@/assets/logo.png.asset.json";
import hero from "@/assets/hero.jpg.asset.json";

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-gold bg-card shadow-card">
      <h2 className="bg-gold-bar px-3 py-2 font-sans text-[15px] font-medium tracking-wide text-navy sm:px-4 sm:text-lg">{title}</h2>
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  );
}

function GuestSelect(p: { label: string; age: string; value: number | null; from: number; onChange: (n: number) => void }) {
  return (
    <Select value={p.value === null ? "" : String(p.value)} onValueChange={(v) => p.onChange(Number(v))}>
      <SelectTrigger aria-label={`${p.label} (${p.age})`} className="h-10 min-w-0 border-input bg-card px-2 sm:px-3">
        <SelectValue placeholder={p.label} />
      </SelectTrigger>
      <SelectContent>
        {Array.from({ length: 10 }, (_, i) => i + p.from).map((n) => (
          <SelectItem key={n} value={String(n)}>
            {n} {p.label} ({p.age})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function TripDesigner({ bookedTour }: { bookedTour?: string }) {
  const { t } = useLang();
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const booked = plannerSelectionForTour(bookedTour);
  const [destinationId, setDestinationId] = useState<DestinationId | null>(booked?.destinationId ?? null);
  const [addonIds, setAddonIds] = useState<AddonId[]>(booked?.addonIds ?? []);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [dateOpen, setDateOpen] = useState(false);
  const [adults, setAdults] = useState<number | null>(null);
  const [children, setChildren] = useState<number | null>(null);
  const [infants, setInfants] = useState<number | null>(null);
  const [chat, setChat] = useState<ChatDetails>(EMPTY_CHAT_DETAILS);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [playing, togglePlaying] = useAutoplay();

  // Arriving from a tour page's "Book This Tour": apply its selection and show it.
  useEffect(() => {
    const sel = plannerSelectionForTour(bookedTour);
    if (!sel) return;
    if (sel.destinationId) setDestinationId(sel.destinationId);
    if (sel.addonIds.length) setAddonIds((prev) => [...new Set([...prev, ...sel.addonIds])]);
    document.getElementById(sel.destinationId ? "step-1" : "step-2")?.scrollIntoView({ block: "center" });
  }, [bookedTour]);

  const live = useMemo(() => TOURS.map((x) => liveTour(x, catalog)), [catalog]);
  const bySlug = (slug: string): LiveTour | undefined => live.find((x) => x.slug === slug);
  const selected = [...(destinationId ? [destinationId] : []), ...ADDONS.map((a) => a.id).filter((id) => addonIds.includes(id))]
    .map((id) => bySlug(CARD_TOUR[id]))
    .filter((x): x is LiveTour => x !== undefined);
  const guests = { adults: adults ?? 1, children: children ?? 0, infants: infants ?? 0 };
  const rates = selected.flatMap((x) => (x.rates ? [x.rates] : []));
  const total = selected.length && rates.length === selected.length ? priceTrip(rates, guests) : null;

  const dateLabel = date ? format(date, "PPP") : null;
  const summary = buildTripSummary({ destinationId, addonIds, dateLabel, adults, children, infants }, chat, {
    adults: t.adults,
    children: t.children,
    infants: t.infants,
  });
  const selectionsText = [
    `tours: ${selected.map((x) => x.title).join(", ") || "none yet"}`,
    `date: ${dateLabel ?? "not set"}`,
    `adults: ${adults ?? "not set"}`,
    `children: ${children ?? "not set"}`,
    `infants: ${infants ?? "not set"}`,
  ].join("; ");

  const toggleAddon = (id: AddonId) => setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const requestQuote = () => {
    if (selected.length === 0) {
      toast.error(t.needSelection);
      document.getElementById("step-1")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setQuoteOpen(true);
  };

  const card = (id: DestinationId | AddonId, on: boolean, role: "radio" | "checkbox", onClick: () => void) => {
    const tour = bySlug(CARD_TOUR[id]);
    if (!tour) return null;
    return (
      <div key={id} className="min-w-0 self-start">
        <button
          type="button"
          role={role}
          aria-checked={on}
          onClick={onClick}
          className="group block w-full rounded-lg text-start outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Gallery
            images={tour.gallery}
            alt={tour.photoAlt}
            playing={playing}
            className={cn("aspect-[3/2] rounded-md border-2 transition-colors", on ? "border-gold" : "border-transparent")}
          />
          <span className="mt-1.5 flex items-start justify-between gap-1 text-[11px] leading-tight font-medium sm:text-sm">
            <span className="min-w-0">{t[tour.titleKey]}</span>
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 flex size-4 shrink-0 items-center justify-center border border-navy",
                role === "radio" ? "rounded-full" : "rounded-[3px]",
                on && role === "checkbox" && "bg-navy text-gold",
              )}
            >
              {on && (role === "radio" ? <span className="size-2 rounded-full bg-gold-deep" /> : <Check className="size-3" strokeWidth={3} />)}
            </span>
          </span>
        </button>
        <p className="mt-0.5 text-[11px] sm:text-sm">
          {tour.rates ? `${t.from} ${formatUsd(tour.rates.adult)}` : t.onRequest}
        </p>
        <Link to="/tours/$slug" params={{ slug: tour.slug }} className="inline-block text-[11px] font-bold text-gold-deep underline underline-offset-2 sm:text-sm">
          {t.viewDetails}
        </Link>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar cartItems={selected.map((x) => t[x.titleKey])} />

      <main className="relative">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[26rem] overflow-hidden">
          <img src={hero.url} alt="" width={1920} height={1080} fetchPriority="high" className="size-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-linear-to-b from-cream/30 via-cream/50 to-cream" />
        </div>

        <div className="relative mx-auto max-w-3xl px-3 pb-10 sm:px-6">
          <div className="flex justify-center pt-4 pb-3">
            <img src={logo.url} alt="Besmora Tours Global" width={801} height={592} className="h-32 w-auto sm:h-44" />
          </div>

          <div className="space-y-3 rounded-2xl border border-gold bg-cream/90 p-2.5 shadow-card sm:space-y-4 sm:p-4">
            <div className="px-2 pt-1 text-center">
              <h1 className="font-display text-[19px] leading-tight font-bold sm:text-4xl">{t.heroTitle}</h1>
              <p className="mx-auto mt-1 max-w-md text-[15px] leading-snug font-medium sm:text-lg">{t.heroSub}</p>
              <button type="button" onClick={togglePlaying} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold bg-card px-3 py-1 text-xs font-medium">
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                {playing ? t.pause : t.play}
              </button>
            </div>

            <div id="step-1" className="scroll-mt-4">
              <Step title={t.step1}>
                <div role="radiogroup" aria-label={t.step1} className="grid grid-cols-3 gap-2 sm:gap-4">
                  {DESTINATIONS.map((d) => card(d.id, destinationId === d.id, "radio", () => setDestinationId(d.id)))}
                </div>
              </Step>
            </div>

            <div id="step-2">
              <Step title={t.step2}>
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {ADDONS.map((a) => card(a.id, addonIds.includes(a.id), "checkbox", () => toggleAddon(a.id)))}
                </div>
              </Step>
            </div>

            <Step title={t.step3}>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] sm:gap-2">
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger
                    aria-label={t.selectDate}
                    className="col-span-3 flex h-10 items-center gap-1.5 rounded-md border border-input bg-card px-2 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:col-span-1 sm:px-3"
                  >
                    <CalendarDays className="size-4 shrink-0 text-gold-deep" />
                    <span className="min-w-0 flex-1 truncate text-start">{date ? format(date, "PP") : t.selectDate}</span>
                    <ChevronDown className="size-4 shrink-0 opacity-70" />
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(d) => {
                        setDate(d);
                        setDateOpen(false);
                      }}
                      disabled={{ before: new Date() }}
                      className="pointer-events-auto p-3"
                    />
                  </PopoverContent>
                </Popover>
                <GuestSelect label={t.adults} age={t.ageAdult} value={adults} from={1} onChange={setAdults} />
                <GuestSelect label={t.children} age={t.ageChild} value={children} from={0} onChange={setChildren} />
                <GuestSelect label={t.infants} age={t.ageInfant} value={infants} from={0} onChange={setInfants} />
              </div>
              {selected.length > 0 && (
                <p data-testid="estimate" className="mt-3 flex items-baseline justify-between gap-3 rounded-md border border-gold bg-cream px-3 py-2 text-sm">
                  <span className="font-bold">{t.estTotal}</span>
                  <span className="font-display text-lg font-bold">{total === null ? t.onRequest : formatUsd(total)}</span>
                </p>
              )}
            </Step>

            <Step title={t.step4}>
              <Concierge selectionsText={selectionsText} summary={summary} onDetails={setChat} />
            </Step>
          </div>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={requestQuote}
              className="w-full rounded-lg bg-gold-bar px-4 py-3.5 font-sans text-base font-bold tracking-wide text-navy shadow-card transition-transform hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy active:scale-[0.99] sm:text-xl"
            >
              {t.cta}
            </button>
            <p className="mt-2 text-xs font-medium sm:text-sm">{t.payNote}</p>
          </div>

          <section aria-labelledby="tours-heading" className="mt-10">
            <h2 id="tours-heading" className="text-center font-display text-xl font-bold sm:text-3xl">
              {t.toursTitle}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
              {live.map((tour) => (
                <Link
                  key={tour.slug}
                  to="/tours/$slug"
                  params={{ slug: tour.slug }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-gold bg-card shadow-card outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Gallery images={tour.gallery} alt={tour.photoAlt} playing={playing} className="aspect-[16/9]" />
                  <span className="flex flex-1 flex-col p-3">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t[tour.durationKey]} · {t[tour.transportKey]}
                    </span>
                    <span className="mt-0.5 flex-1 font-display text-base leading-snug font-bold">{t[tour.titleKey]}</span>
                    <span className="mt-2 flex items-center justify-between gap-2 text-sm font-bold">
                      <span>{tour.rates ? `${t.from} ${formatUsd(tour.rates.adult)} ${t.perAdult}` : t.onRequest}</span>
                      <span className="inline-flex items-center gap-1 text-gold-deep">
                        {t.viewDetails} <ArrowRight className="size-4 rtl:-scale-x-100" />
                      </span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <QuoteDialog
        open={quoteOpen}
        onOpenChange={setQuoteOpen}
        tours={selected}
        travelDate={date ? format(date, "yyyy-MM-dd") : null}
        guests={guests}
        chatDetails={chat}
      />
    </div>
  );
}
