import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CircleCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitQuoteRequest } from "@/lib/quote.functions";
import type { ChatDetails, TripSummary } from "@/lib/trip";
import type { Dict, Lang } from "@/lib/i18n";

export interface QuotePayload {
  destination: string;
  addons: string[];
  travelDate: string | null;
  adults: number;
  children: number;
  chatDetails: ChatDetails;
  language: Lang;
}

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  t: Dict;
  payload: QuotePayload;
  summary: TripSummary;
}

export function QuoteDialog({ open, onOpenChange, t, payload, summary }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [trap, setTrap] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const submit = useServerFn(submitQuoteRequest);

  const mutation = useMutation({
    mutationFn: () => submit({ data: { ...payload, name, email, phone, notes, trap } }),
    onSuccess: (res) => {
      if (res.ok) setReference(res.reference);
      else setFailed(true);
    },
    onError: () => setFailed(true),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    setFailed(false);
    mutation.mutate();
  };

  const handleOpen = (o: boolean) => {
    if (!o && reference) {
      setReference(null);
      setNotes("");
    }
    onOpenChange(o);
  };

  const rows: [string, string][] = [
    [t.fDestination, payload.destination],
    [t.fAddons, payload.addons.join(", ") || t.none],
    [t.sDates, summary.dates || t.notSet],
    [t.sGuests, summary.guests || t.notSet],
    [t.sDestinations, summary.destinations.join(", ") || t.notSet],
  ];
  if (summary.preferences.length) rows.push([t.sPreferences, summary.preferences.join(", ")]);

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        {reference ? (
          <div className="py-4 text-center">
            <CircleCheck className="mx-auto size-12 text-gold-deep" />
            <DialogTitle className="mt-3 font-display text-xl">{t.doneTitle}</DialogTitle>
            <DialogDescription className="mt-2 text-foreground">{t.doneBody}</DialogDescription>
            <p className="mt-4 inline-block rounded-md border border-gold bg-cream px-4 py-2 text-sm">
              {t.reference}: <span className="font-bold tracking-wider">{reference}</span>
            </p>
            <p className="mt-4 text-xs text-muted-foreground">{t.swift}</p>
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
            <dl className="space-y-1 rounded-lg border border-gold bg-cream p-3 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-2">
                  <dt className="font-bold">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="q-name">{t.name}</Label>
                <Input
                  id="q-name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="q-email">{t.email}</Label>
                <Input
                  id="q-email"
                  type="email"
                  required
                  maxLength={255}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="q-phone">{t.phone}</Label>
                <Input
                  id="q-phone"
                  type="tel"
                  maxLength={40}
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="q-notes">{t.notes}</Label>
                <Textarea
                  id="q-notes"
                  rows={2}
                  maxLength={1000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="hidden" aria-hidden="true">
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  name="company_website"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                />
              </div>
            </div>
            {failed && (
              <p role="alert" className="text-sm text-destructive">
                {t.failed}
              </p>
            )}
            <p className="text-center text-xs text-muted-foreground">{t.swift}</p>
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
