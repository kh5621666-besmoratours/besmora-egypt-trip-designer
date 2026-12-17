import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { z } from "zod";

const input = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40),
  notes: z.string().trim().max(1000),
  destination: z.string().trim().min(1).max(120),
  addons: z.array(z.string().trim().max(80)).max(5),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  adults: z.number().int().min(1).max(20),
  children: z.number().int().min(0).max(20),
  chatDetails: z.object({
    dates: z.string().max(200),
    guests: z.string().max(200),
    destinations: z.array(z.string().max(80)).max(8),
    preferences: z.array(z.string().max(200)).max(8),
  }),
  language: z.enum(["en", "es", "ar"]),
  trap: z.string().max(200),
});

export const submitQuoteRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }): Promise<{ ok: true; reference: string } | { ok: false }> => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("quote_requests").insert({
      id,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      notes: data.notes || null,
      destination: data.destination,
      addons: data.addons,
      travel_date: data.travelDate,
      adults: data.adults,
      children: data.children,
      chat_details: data.chatDetails,
      language: data.language,
    });
    if (error) {
      console.error("quote request insert failed", error.message);
      return { ok: false };
    }
    const reference = id.slice(0, 8).toUpperCase();
    if (data.trap) return { ok: true, reference }; // a bot: stored, not emailed

    const c = data.chatDetails;
    const lines = [
      `Reference: ${reference}`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || "-"}`,
      "",
      `Destination & flights: ${data.destination}`,
      `Add-on day trips: ${data.addons.join(", ") || "None"}`,
      `Travel date: ${data.travelDate ?? "Not set"}`,
      `Guests: ${data.adults} adults, ${data.children} children`,
      "",
      "From the concierge chat:",
      `Dates: ${c.dates || "-"}`,
      `Guests: ${c.guests || "-"}`,
      `Destinations: ${c.destinations.join(", ") || "-"}`,
      `Preferences: ${c.preferences.join(", ") || "-"}`,
      "",
      `Notes: ${data.notes || "-"}`,
    ];
    const result = await notifyOwner(
      { subject: "New custom quote request", text: lines.join("\n"), replyTo: data.email },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `quote-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true, reference };
  });
