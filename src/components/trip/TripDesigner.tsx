import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { CalendarDays, ChevronDown, Check } from "lucide-react";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  ADDONS,
  DESTINATIONS,
  EMPTY_CHAT_DETAILS,
  addonLabels,
  buildTripSummary,
  destinationLabel,
  type AddonId,
  type ChatDetails,
  type DestinationId,
} from "@/lib/trip";
import { DICTS, type Lang } from "@/lib/i18n";
import { CARD_TOUR, TOURS, plannerSelectionForTour } from "@/lib/tours";
import { TopBar } from "./TopBar";
import { TourCard } from "./TourCard";
import { Concierge } from "./Concierge";
import { QuoteDialog } from "./QuoteDialog";
import logo from "@/assets/logo.png.asset.json";
import temple from "@/assets/temple.jpg.asset.json";
import sharm from "@/assets/sharm.jpg.asset.json";
import hurghada from "@/assets/hurghada.jpg.asset.json";
import nile from "@/assets/nile.jpg.asset.json";
import alexandria from "@/assets/alexandria.jpg.asset.json";
import fayoum from "@/assets/fayoum.jpg.asset.json";

const PHOTOS: Record<DestinationId | AddonId, { url: string; alt: string }> = {
  sharm: { url: sharm.url, alt: "Turquoise Red Sea bay at Sharm El Sheikh" },
  hurghada: { url: hurghada.url, alt: "Passenger jet on the apron at Hurghada" },
  nile: { url: nile.url, alt: "Cruise ship on the Nile at sunset" },
  alexandria: { url: alexandria.url, alt: "Citadel of Qaitbay on the Alexandria seafront" },
  fayoum: { url: fayoum.url, alt: "Waterfalls at Wadi El Rayan in Fayoum Oasis" },
};

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-gold bg-card shadow-card">
      <h2 className="bg-gold-bar px-3 py-2 font-sans text-[15px] font-medium tracking-wide text-navy sm:px-4 sm:text-lg">
        {title}
      </h2>
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  );
}

function SwitchMark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute right-1.5 bottom-1.5 flex h-4 w-7 items-center rounded-full border border-cream/80 p-0.5 transition-colors",
        on ? "bg-gold" : "bg-navy/50",
      )}
    >
      <span
        className={cn("size-2.5 rounded-full bg-cream transition-transform", on && "translate-x-3")}
      />
    </span>
  );
}

function DetailsLink({ id, label }: { id: DestinationId | AddonId; label: string }) {
  const slug = CARD_TOUR[id];
  if (!slug) return null;
  return (
    <Link
      to="/tours/$slug"
      params={{ slug }}
      className="mt-1 inline-block text-[11px] font-bold text-gold-deep underline underline-offset-2 sm:text-sm"
    >
      {label}
    </Link>
  );
}

export function TripDesigner({ bookedTour }: { bookedTour?: string }) {
  const booked = plannerSelectionForTour(bookedTour);
  const [lang, setLang] = useState<Lang>("en");
  const [destinationId, setDestinationId] = useState<DestinationId | null>(
    booked?.destinationId ?? null,
  );
  const [addonIds, setAddonIds] = useState<AddonId[]>(booked?.addonIds ?? []);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [dateOpen, setDateOpen] = useState(false);
  const [adults, setAdults] = useState<number | null>(null);
  const [children, setChildren] = useState<number | null>(null);
  const [chat, setChat] = useState<ChatDetails>(EMPTY_CHAT_DETAILS);
  const [quoteOpen, setQuoteOpen] = useState(false);

  // Arriving from a tour page's "Book This Tour": apply its selection and show it.
  useEffect(() => {
    const sel = plannerSelectionForTour(bookedTour);
    if (!sel) return;
    if (sel.destinationId) setDestinationId(sel.destinationId);
    if (sel.addonIds.length) setAddonIds((prev) => [...new Set([...prev, ...sel.addonIds])]);
    document
      .getElementById(sel.destinationId ? "step-1" : "step-2")
      ?.scrollIntoView({ block: "center" });
  }, [bookedTour]);

  const t = DICTS[lang];
  const dateLabel = date ? format(date, "PPP") : null;

  const summary = useMemo(
    () =>
      buildTripSummary({ destinationId, addonIds, dateLabel, adults, children }, chat, {
        adult: t.adult,
        adults: t.adultsLower,
        child: t.child,
        children: t.childrenLower,
      }),
    [destinationId, addonIds, dateLabel, adults, children, chat, t],
  );

  const destination = destinationLabel(destinationId);
  const addons = addonLabels(addonIds);
  const cartItems = [...(destination ? [destination] : []), ...addons];
  const selectionsText = [
    `destination: ${destination || "none yet"}`,
    `add-ons: ${addons.join(", ") || "none"}`,
    `date: ${dateLabel ?? "not set"}`,
    `adults: ${adults ?? "not set"}`,
    `children: ${children ?? "not set"}`,
  ].join("; ");

  const toggleAddon = (id: AddonId) =>
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const requestQuote = () => {
    if (!destinationId) {
      toast.error(t.needDestination);
      document.getElementById("step-1")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setQuoteOpen(true);
  };

  return (
    <div className="min-h-screen bg-background" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <TopBar t={t} lang={lang} onLang={setLang} cartItems={cartItems} />

      <main className="relative">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[26rem] overflow-hidden">
          <img
            src={temple.url}
            alt=""
            fetchPriority="high"
            className="size-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-linear-to-b from-cream/40 via-cream/60 to-cream" />
        </div>

        <div className="relative mx-auto max-w-3xl px-3 pb-10 sm:px-6">
          <div className="flex justify-center pt-4 pb-3">
            <img
              src={logo.url}
              alt="Besmora Tours Global USA"
              width={801}
              height={592}
              fetchPriority="high"
              className="h-32 w-auto sm:h-44"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-gold bg-cream/90 p-2.5 shadow-card sm:space-y-4 sm:p-4">
            <div className="px-2 pt-1 text-center">
              <h1 className="font-display text-[19px] leading-tight font-bold sm:text-4xl">
                {t.heroTitle}
              </h1>
              <p className="mx-auto mt-1 max-w-md text-[15px] leading-snug font-medium sm:text-lg">
                {t.heroSub}
              </p>
            </div>

            <div id="step-1" className="scroll-mt-4">
              <Step title={t.step1}>
                <div
                  role="radiogroup"
                  aria-label={t.step1}
                  className="grid grid-cols-3 gap-2 sm:gap-4"
                >
                  {DESTINATIONS.map((d) => {
                    const on = destinationId === d.id;
                    const photo = PHOTOS[d.id];
                    return (
                      <div key={d.id} className="self-start">
                        <button
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setDestinationId(d.id)}
                          className="group block w-full rounded-lg text-start outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span
                            className={cn(
                              "relative block overflow-hidden rounded-md border-2 transition-colors",
                              on ? "border-gold" : "border-transparent",
                            )}
                          >
                            <img
                              src={photo.url}
                              alt={photo.alt}
                              loading="lazy"
                              className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <SwitchMark on={on} />
                          </span>
                          <span className="mt-1.5 flex items-start justify-between gap-1 text-[11px] leading-tight sm:text-sm">
                            <span dir="ltr">
                              <span className="font-medium">{d.title}</span> <span>{d.detail}</span>
                            </span>
                            <span
                              aria-hidden="true"
                              className="mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full border border-navy sm:size-4"
                            >
                              {on && <span className="size-2 rounded-full bg-gold-deep" />}
                            </span>
                          </span>
                        </button>
                        <DetailsLink id={d.id} label={t.viewDetails} />
                      </div>
                    );
                  })}
                </div>
              </Step>
            </div>

            <div id="step-2">
              <Step title={t.step2}>
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {ADDONS.map((a) => {
                    const on = addonIds.includes(a.id);
                    const photo = PHOTOS[a.id];
                    return (
                      <div key={a.id} className="self-start">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          onClick={() => toggleAddon(a.id)}
                          className="group block w-full rounded-lg text-start outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span
                            className={cn(
                              "block overflow-hidden rounded-md border-2 transition-colors",
                              on ? "border-gold" : "border-transparent",
                            )}
                          >
                            <img
                              src={photo.url}
                              alt={photo.alt}
                              loading="lazy"
                              className="aspect-[5/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </span>
                          <span className="mt-1.5 flex items-center gap-2 text-[13px] font-medium sm:text-base">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "flex size-4 shrink-0 items-center justify-center rounded-[3px] border border-navy sm:size-5",
                                on && "bg-navy text-gold",
                              )}
                            >
                              {on && <Check className="size-3 sm:size-4" strokeWidth={3} />}
                            </span>
                            <span dir="ltr">{a.title}</span>
                          </span>
                        </button>
                        <DetailsLink id={a.id} label={t.viewDetails} />
                      </div>
                    );
                  })}
                </div>
              </Step>
            </div>

            <Step title={t.step3}>
              <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(0,0.95fr)_minmax(0,1.1fr)] gap-1.5 sm:gap-2">
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger
                    aria-label={t.selectDate}
                    className="flex h-10 items-center gap-1.5 rounded-md border border-input bg-card px-2 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
                  >
                    <CalendarDays className="size-4 shrink-0 text-gold-deep" />
                    <span className="min-w-0 flex-1 truncate text-start">
                      {date ? format(date, "PP") : t.selectDate}
                    </span>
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

                <Select
                  value={adults === null ? "" : String(adults)}
                  onValueChange={(v) => setAdults(Number(v))}
                >
                  <SelectTrigger
                    aria-label={t.adults}
                    className="h-10 border-input bg-card px-2 sm:px-3"
                  >
                    <SelectValue placeholder={t.adults} />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n} {n === 1 ? t.adult : t.adultsLower}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={children === null ? "" : String(children)}
                  onValueChange={(v) => setChildren(Number(v))}
                >
                  <SelectTrigger
                    aria-label={t.children}
                    className="h-10 border-input bg-card px-2 sm:px-3"
                  >
                    <SelectValue placeholder={t.children} />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 9 }, (_, i) => i).map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n} {n === 1 ? t.child : t.childrenLower}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </Step>

            <Step title={t.step4}>
              <Concierge
                t={t}
                selectionsText={selectionsText}
                summary={summary}
                onDetails={setChat}
              />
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
            <p className="mt-2 text-xs font-medium sm:text-sm">{t.swift}</p>
          </div>

          <section aria-labelledby="tours-heading" className="mt-10">
            <h2
              id="tours-heading"
              className="text-center font-display text-xl font-bold sm:text-3xl"
            >
              {t.toursTitle}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4" dir="ltr">
              {TOURS.map((tour) => (
                <TourCard key={tour.slug} tour={tour} />
              ))}
            </div>
          </section>
        </div>
      </main>

      <QuoteDialog
        open={quoteOpen}
        onOpenChange={setQuoteOpen}
        t={t}
        summary={summary}
        payload={{
          destination,
          addons,
          travelDate: date ? format(date, "yyyy-MM-dd") : null,
          adults: adults ?? 1,
          children: children ?? 0,
          chatDetails: chat,
          language: lang,
        }}
      />
    </div>
  );
}
