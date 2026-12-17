import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";
import type { ChatDetails } from "./trip";

export interface ConciergeTurn {
  role: "user" | "assistant";
  content: string;
}

export type ConciergeResult =
  | { ok: true; reply: string; details: ChatDetails }
  | { ok: false; error: "credits" | "busy" | "failed" };

const INSTRUCTIONS = `You are the Besmora AI Concierge for Besmora Tours Global USA, a company that designs private, flight-based trips to Egypt.

What travelers can choose on this page:
- Destination and flights: "Sharm El Sheikh to Cairo (Flight)", "Hurghada to Cairo (Flight)", or "4-Day Nile Cruise (Luxor & Aswan Flight)".
- Add-on day trips: "Alexandria Day Trip", "Fayoum Oasis Day Trip".
- A travel date, number of adults and number of children.
- A "Request Custom Quote & Voucher" button. Payment is by direct bank transfer (SWIFT) only, with no third-party payment gateways.

Rules:
- Always reply in the language of the traveler's latest message (English, Spanish, Arabic or any other).
- Be warm, polished and brief: at most about 70 words. Confirm the details you understood and ask one helpful next question.
- Never state prices, availability, hotel names, schedules or policies; say the team confirms these in the custom quote.
- Stay on the topic of planning this Egypt trip.

Also extract the trip details from the whole conversation:
- dates: travel dates or month as the traveler said them, or "" if unknown.
- guests: number and kind of travelers, or "" if unknown.
- destinations: place names in Egypt the traveler wants, in English, or [].
- preferences: short notes such as hotel class, trip length or interests, or [].`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "dates", "guests", "destinations", "preferences"],
  properties: {
    reply: { type: "string" },
    dates: { type: "string" },
    guests: { type: "string" },
    destinations: { type: "array", items: { type: "string" } },
    preferences: { type: "array", items: { type: "string" } },
  },
};

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 8) : [];

export async function askConcierge(turns: ConciergeTurn[], selections: string): Promise<ConciergeResult> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `${INSTRUCTIONS}\n\nThe traveler's current selections on the page: ${selections}`,
      input: turns.map((t) => ({ role: t.role, content: t.content })),
      text: { format: { type: "json_schema", name: "concierge_reply", schema: SCHEMA, strict: true } },
    });
    let text = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null) return { ok: false, error: "failed" };
    const o = parsed as Record<string, unknown>;
    const reply = typeof o["reply"] === "string" ? o["reply"] : "";
    if (!reply) return { ok: false, error: "failed" };
    return {
      ok: true,
      reply,
      details: {
        dates: typeof o["dates"] === "string" ? o["dates"] : "",
        guests: typeof o["guests"] === "string" ? o["guests"] : "",
        destinations: strings(o["destinations"]),
        preferences: strings(o["preferences"]),
      },
    };
  } catch (error) {
    if (error instanceof PaymentRequiredError) return { ok: false, error: "credits" };
    if (error instanceof RateLimitError) return { ok: false, error: "busy" };
    if (error instanceof GatewayError) {
      console.error("concierge gateway error", error.code, error.httpStatus, JSON.stringify(error.ids));
    } else {
      console.error("concierge error", error);
    }
    return { ok: false, error: "failed" };
  }
}
