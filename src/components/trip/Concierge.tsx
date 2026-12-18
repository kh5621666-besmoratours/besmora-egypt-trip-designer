import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import { Headset, Send } from "lucide-react";
import { sendConciergeMessage } from "@/lib/concierge.functions";
import type { ChatDetails, TripSummary } from "@/lib/trip";
import type { Dict } from "@/lib/i18n";

interface Turn {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  t: Dict;
  selectionsText: string;
  summary: TripSummary;
  onDetails: (d: ChatDetails) => void;
}

const ERRORS = {
  credits: "The concierge is unavailable right now because the AI credits have run out.",
  busy: "The concierge is very busy right now. Please try again in a moment.",
  failed: "The concierge could not answer. Please try again.",
};

export function Concierge({ t, selectionsText, summary, onDetails }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const send = useServerFn(sendConciergeMessage);

  const mutation = useMutation({
    mutationFn: (messages: Turn[]) => send({ data: { messages, selections: selectionsText } }),
    onSuccess: (res) => {
      if (res.ok) {
        setTurns((prev) => [...prev, { role: "assistant", content: res.reply }]);
        onDetails(res.details);
      } else {
        setError(ERRORS[res.error]);
      }
    },
    onError: () => setError(ERRORS.failed),
  });

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, mutation.isPending]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || mutation.isPending) return;
    const next: Turn[] = [...turns, { role: "user", content }];
    setTurns(next);
    setText("");
    setError(null);
    mutation.mutate(next);
  };

  const rows: [string, string][] = [
    [t.sDates, summary.dates],
    [t.sGuests, summary.guests],
    [t.sDestinations, summary.destinations.join(", ")],
    [t.sPreferences, summary.preferences.join(", ")],
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
      <div className="flex min-w-0 flex-col">
        <div
          ref={listRef}
          role="log"
          aria-label={t.concierge}
          className="flex h-64 flex-col gap-3 overflow-y-auto pe-1"
        >
          <Bubble name={t.concierge} bot>
            {t.greeting}
          </Bubble>
          {turns.map((m, i) =>
            m.role === "user" ? (
              <Bubble key={i} name={t.you}>
                {m.content}
              </Bubble>
            ) : (
              <Bubble key={i} name={t.concierge} bot>
                <div className="space-y-1.5 [&_ol]:list-decimal [&_ol]:ps-4 [&_ul]:list-disc [&_ul]:ps-4">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </Bubble>
            ),
          )}
          {mutation.isPending && (
            <p className="ps-10 text-xs text-muted-foreground">{t.thinking}</p>
          )}
          {error && (
            <p role="alert" className="ps-10 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>
        <form onSubmit={submit} className="mt-2 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            aria-label={t.concierge}
            placeholder={t.chatPlaceholder}
            className="h-10 min-w-0 flex-1 rounded-md border border-input bg-card px-3 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            disabled={!text.trim() || mutation.isPending}
            aria-label={t.send}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-navy text-gold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Send className="size-4 rtl:-scale-x-100" />
          </button>
        </form>
      </div>

      <aside
        aria-label={t.summaryTitle}
        data-testid="trip-summary"
        className="self-start rounded-lg border border-gold bg-cream p-3 text-xs leading-relaxed"
      >
        <p className="mb-1 font-bold">{t.summaryTitle}</p>
        <dl>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="inline font-bold">{k}: </dt>
              <dd className="inline">{v ? `[${v}]` : t.sEmpty}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}

function Bubble({
  name,
  bot,
  children,
}: {
  name: string;
  bot?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-2">
      <div
        aria-hidden="true"
        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
          bot ? "bg-navy text-gold" : "bg-gold-soft text-navy"
        }`}
      >
        {bot ? <Headset className="size-4" /> : name.charAt(0)}
      </div>
      <div
        className={`min-w-0 rounded-lg px-3 py-2 text-sm ${bot ? "bg-cream border border-border" : "bg-muted"}`}
      >
        <p className="text-xs font-bold">{name}</p>
        <div className="break-words">{children}</div>
      </div>
    </div>
  );
}
