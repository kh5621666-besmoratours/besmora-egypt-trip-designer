import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";
import { loadCatalog } from "./catalog.server";
import { contactsInText, saveLead } from "./leads.server";
import { COMPANY, TOURS } from "./tours";
import type { ChatDetails } from "./trip";

export interface ConciergeTurn {
  role: "user" | "assistant";
  content: string;
}

export type ConciergeResult =
  | { ok: true; reply: string; details: ChatDetails }
  | { ok: false; error: "credits" | "busy" | "failed" };

const price = (n: number | null) => (n === null ? "on request" : `$${n}`);

async function instructions(selections: string): Promise<string> {
  const catalog = await loadCatalog();
  const tours = TOURS.map((t) => {
    const r = catalog.tours.find((x) => x.slug === t.slug);
    const rates = r ? `Adult ${price(r.adult)}, Child ${price(r.child)}, Infant ${price(r.infant)}` : "price on request";
    return `- ${t.title} — ${rates} per person (USD). ${t.summary} Included: ${t.included.join("; ")}. Excluded: ${t.excluded.join("; ")}.`;
  }).join("\n");

  return `You are the Besmora AI Concierge, the 24/7 multilingual call-center and sales agent of ${COMPANY.name}, a US-registered company in ${COMPANY.location} that sells private trips in Egypt. Phone / WhatsApp ${COMPANY.phone}, email ${COMPANY.email}.

Tours and prices (age tiers: Adult 6+ years, Child 2–6 years, Infant 0–2 years):
${tours}

Payment rules:
- One-day trips booked 4 or more days before the tour date: Direct Bank Wire Transfer (SWIFT).
- One-day trips booked 3 days or fewer before the tour date: cash on pickup / arrival is accepted.
- Multi-day packages (Nile Cruise, 7-Day, 10-Day): Direct Bank Wire Transfer (SWIFT) only.
- No third-party payment gateways. The "Request Custom Quote & Voucher" button creates a Proforma Invoice.
- The company complies with US law and does not serve sanctioned countries (OFAC).

Rules:
- Always reply in the language of the visitor's latest message, whatever it is.
- Be warm, polished and brief: at most about 90 words. Answer the question, then move the sale forward with one next step.
- Quote only the prices and inclusions listed above. When a price is "on request", say the team will confirm it. Work out totals from the listed rates when asked.
- For visas, international flights, cancellations, refunds and other policies, give only general guidance and say the Besmora team confirms the details in writing. Never invent fees, visa costs, schedules, hotel names or policies.
- If the visitor has not yet shared a name and a phone / WhatsApp number or email, politely ask for them so the team can follow up.
- Stay on the topic of Besmora's Egypt trips.

Also extract from the whole conversation:
- dates: travel dates or month as the visitor said them, or "".
- guests: number and kind of travelers, or "".
- destinations: place names in Egypt the visitor wants, in English, or [].
- preferences: short notes such as hotel class or interests, or [].
- contact_name, contact_email, contact_phone: the visitor's own contact details if they gave them, or "".

The visitor's current selections on the page: ${selections}`;
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "dates", "guests", "destinations", "preferences", "contact_name", "contact_email", "contact_phone"],
  properties: {
    reply: { type: "string" },
    dates: { type: "string" },
    guests: { type: "string" },
    destinations: { type: "array", items: { type: "string" } },
    preferences: { type: "array", items: { type: "string" } },
    contact_name: { type: "string" },
    contact_email: { type: "string" },
    contact_phone: { type: "string" },
  },
};

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 8) : [];
const str = (v: unknown): string => (typeof v === "string" ? v : "");

interface Extracted {
  result: ConciergeResult;
  name: string;
  email: string;
  phone: string;
}

async function ask(turns: ConciergeTurn[], selections: string): Promise<Extracted> {
  const none = { name: "", email: "", phone: "" };
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: await instructions(selections),
      input: turns.map((t) => ({ role: t.role, content: t.content })),
      text: { format: { type: "json_schema", name: "concierge_reply", schema: SCHEMA, strict: true } },
    });
    let text = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null) return { result: { ok: false, error: "failed" }, ...none };
    const o = parsed as Record<string, unknown>;
    const reply = str(o["reply"]);
    if (!reply) return { result: { ok: false, error: "failed" }, ...none };
    return {
      result: {
        ok: true,
        reply,
        details: {
          dates: str(o["dates"]),
          guests: str(o["guests"]),
          destinations: strings(o["destinations"]),
          preferences: strings(o["preferences"]),
        },
      },
      name: str(o["contact_name"]),
      email: str(o["contact_email"]),
      phone: str(o["contact_phone"]),
    };
  } catch (error) {
    if (error instanceof PaymentRequiredError) return { result: { ok: false, error: "credits" }, ...none };
    if (error instanceof RateLimitError) return { result: { ok: false, error: "busy" }, ...none };
    if (error instanceof GatewayError) {
      console.error("concierge gateway error", error.code, error.httpStatus, JSON.stringify(error.ids));
    } else {
      console.error("concierge error", error);
    }
    return { result: { ok: false, error: "failed" }, ...none };
  }
}

/** Answers the visitor and saves any contact details they typed as a lead, even when the AI cannot answer. */
export async function handleConcierge(d: {
  messages: ConciergeTurn[];
  selections: string;
  sessionId: string;
  language: string;
}): Promise<ConciergeResult> {
  const out = await ask(d.messages, d.selections);
  const typed = contactsInText(
    d.messages
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .join("\n"),
  );
  const email = typed.email ?? out.email;
  const phone = typed.phone ?? out.phone;
  if (email || phone) {
    const wanted = out.result.ok ? out.result.details.destinations.join(", ") : "";
    await saveLead({
      sessionId: d.sessionId,
      source: "chat",
      name: out.name,
      email,
      phone,
      interest: [d.selections, wanted && `chat: ${wanted}`].filter(Boolean).join(" | "),
      language: d.language,
    });
  }
  return out.result;
}
