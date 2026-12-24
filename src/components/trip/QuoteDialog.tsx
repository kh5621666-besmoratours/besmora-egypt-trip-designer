import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CircleCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLang } from "@/components/LangProvider";
import { submitBooking } from "@/lib/booking.functions";
import { captureLead } from "@/lib/leads.functions";
import { formatUsd, paymentMethod, priceTrip, type Guests } from "@/lib/pricing";
import { getSessionId } from "@/lib/session";
import type { LiveTour } from "@/lib/tours";
import { EMPTY_CHAT_DETAILS, type ChatDetails } from "@/lib/trip";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  tours: LiveTour[];
  travelDate: string | null;
  guests: Guests;
  chatDetails?: ChatDetails;
  /** Let the visitor set date and guests here (tour pages without the planner). */
  askGuests?: boolean;
}

export function QuoteDialog({ open, onOpenChange, tours, travelDate, guests, chatDetails, askGuests }: Props) {
  const { t, lang } = useLang();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [trap, setTrap] = useState("");
  const [ownDate, setOwnDate] = useState("");
  const [own, setOwn] = useState<Guests>({ adults: 2, children: 0, infants: 0 });
  const [number, setNumber] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const submit = useServerFn(submitBooking);
  const lead = useServerFn(captureLead);

  const g = askGuests ? own : guests;
  const date = askGuests ? ownDate || null : travelDate;
  const titles = tours.map((x) => t[x.titleKey]);
  const rates = tours.flatMap((x) => (x.rates ? [x.rates] : []));
  const total = rates.length === tours.length ? priceTrip(rates, g) : null;
  const method = paymentMethod(
    tours.map((x) => x.kind),
    date,
    new Date().toISOString().slice(0, 10),
  );

  const mutation = useMutation({
    mutationFn: () =>
      submit({
        data: {
          sessionId: getSessionId(),
          name,
          email,
          phone,
          notes,
          slugs: tours.map((x) => x.slug),
          travelDate: date,
          adults: g.adults,
          children: g.children,
          infants: g.infants,
          chatDetails: chatDetails ?? EMPTY_CHAT_DETAILS,
          language: lang,
          trap,
        },
      }),
    onSuccess: (res) => {
      if (res.ok) setNumber(res.number);
      else setFailed(true);
    },
    onError: () => setFailed(true),
  });

  // Contact details are kept as a lead as soon as they are typed, even if the form is never sent.
  const saveLead = () => {
    if (!email && !phone) return;
    void lead({
      data: { sessionId: getSessionId(), name, email, phone, interest: tours.map((x) => x.title).join(" + "), language: lang },
    }).catch(() => undefined);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    setFailed(false);
    mutation.mutate();
  };

  const handleOpen = (o: boolean) => {
    if (!o && number) {
      setNumber(null);
      setNotes("");
    }
    onOpenChange(o);
  };

  const guestText = [
    `${g.adults} ${t.adults}`,
    g.children ? `${g.children} ${t.children}` : "",
    g.infants ? `${g.infants} ${t.infants}` : "",
  ]
    .filter(Boolean)
    .join(", ");
  const rows: [string, string][] = [
    [t.tours, titles.join(" + ")],
    [t.travelDate, date ?? t.notSet],
    [t.sGuests, guestText],
    [t.estTotal, total === null ? t.onRequest : formatUsd(total)],
    [t.payMethod, method === "cash" ? t.payCash : t.paySwift],
  ];
  const num = (v: string, min: number) => Math.max(min, Math.min(20, Number.parseInt(v, 10) || min));

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        {number ? (
          <div className="py-4 text-center">
            <CircleCheck className="mx-auto size-12 text-gold-deep" />
            <DialogTitle className="mt-3 font-display text-xl">{t.doneTitle}</DialogTitle>
            <DialogDescription className="mt-2 text-foreground">{t.doneBody}</DialogDescription>
            <p className="mt-4 inline-block rounded-md border border-gold bg-cream px-4 py-2 text-sm font-bold tracking-wider" dir="ltr">
              {number}
            </p>
            <Button className="mt-5 w-full" onClick={() => handleOpen(false)}>
              {t.close}
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">{t.modalTitle}</DialogTitle>
              <DialogDescription>{t.modalDesc}</DialogDescription>
            </DialogHeader>
            {askGuests && (
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-3 space-y-1.5">
                  <Label htmlFor="q-date">{t.travelDate}</Label>
                  <Input id="q-date" type="date" value={ownDate} onChange={(e) => setOwnDate(e.target.value)} />
                </div>
                {(
                  [
                    ["adults", t.adults, 1],
                    ["children", t.children, 0],
                    ["infants", t.infants, 0],
                  ] as const
                ).map(([k, label, min]) => (
                  <div key={k} className="space-y-1.5">
                    <Label htmlFor={`q-${k}`}>{label}</Label>
                    <Input
                      id={`q-${k}`}
                      type="number"
                      min={min}
                      max={20}
                      value={own[k]}
                      onChange={(e) => setOwn((p) => ({ ...p, [k]: num(e.target.value, min) }))}
                    />
                  </div>
                ))}
              </div>
            )}
            <dl className="space-y-1 rounded-lg border border-gold bg-cream p-3 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-2">
                  <dt className="font-bold">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="q-name">{t.name}</Label>
                <Input id="q-name" required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="q-email">{t.email}</Label>
                <Input id="q-email" type="email" required maxLength={255} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={saveLead} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="q-phone">{t.phone}</Label>
                <Input id="q-phone" type="tel" maxLength={40} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={saveLead} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="q-notes">{t.notes}</Label>
                <Textarea id="q-notes" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="hidden" aria-hidden="true">
                <input tabIndex={-1} autoComplete="off" name="company_website" value={trap} onChange={(e) => setTrap(e.target.value)} />
              </div>
            </div>
            {failed && (
              <p role="alert" className="text-sm text-destructive">
                {t.failed}
              </p>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => handleOpen(false)}>
                {t.cancel}
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? t.sending : t.submit}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
