import { notifyOwner } from "@lovable.dev/email-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { loadCatalog } from "./catalog.server";
import { saveLead } from "./leads.server";
import { paymentMethod, priceTour, type PaymentMethod, type TourKind } from "./pricing";
import { findTour } from "./tours";

export type InvoiceItem = {
  slug: string;
  title: string;
  adult: number;
  child: number | null;
  infant: number | null;
  total: number | null;
};

export type BookingInput = {
  sessionId: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  slugs: string[];
  travelDate: string | null;
  adults: number;
  children: number;
  infants: number;
  chatDetails: { dates: string; guests: string; destinations: string[]; preferences: string[] };
  language: string;
  trap: string;
};

export type InvoiceView = {
  id: string;
  number: string;
  createdAt: string;
  status: string;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  travelDate: string | null;
  adults: number;
  children: number;
  infants: number;
  items: InvoiceItem[];
  total: number | null;
  paymentMethod: PaymentMethod;
  bankDetails: string;
};

export function parseItems(v: unknown): InvoiceItem[] {
  if (!Array.isArray(v)) return [];
  const num = (x: unknown) => (typeof x === "number" ? x : null);
  const out: InvoiceItem[] = [];
  for (const x of v) {
    if (typeof x !== "object" || x === null) continue;
    const o = x as Record<string, unknown>;
    const slug = o["slug"];
    const title = o["title"];
    const adult = o["adult"];
    if (typeof slug !== "string" || typeof title !== "string" || typeof adult !== "number") continue;
    out.push({ slug, title, adult, child: num(o["child"]), infant: num(o["infant"]), total: num(o["total"]) });
  }
  return out;
}

/** Prices come from the stored rates, never from the browser. */
export async function createInvoice(
  d: BookingInput,
): Promise<{ ok: true; id: string; number: string } | { ok: false }> {
  const catalog = await loadCatalog();
  const guests = { adults: d.adults, children: d.children, infants: d.infants };
  const items: InvoiceItem[] = [];
  const kinds: TourKind[] = [];
  for (const slug of d.slugs) {
    const tour = findTour(slug);
    const row = catalog.tours.find((r) => r.slug === slug);
    if (!tour || !row) return { ok: false };
    kinds.push(tour.kind);
    items.push({ slug, title: tour.title, adult: row.adult, child: row.child, infant: row.infant, total: priceTour(row, guests) });
  }
  const total = items.every((i) => i.total !== null) ? items.reduce((s, i) => s + (i.total ?? 0), 0) : null;
  const method = paymentMethod(kinds, d.travelDate, new Date().toISOString().slice(0, 10));

  const { data: row, error } = await supabaseAdmin
    .from("invoices")
    .insert({
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      notes: d.notes || null,
      travel_date: d.travelDate,
      adults: d.adults,
      children: d.children,
      infants: d.infants,
      items,
      total,
      payment_method: method,
      chat_details: d.chatDetails,
      language: d.language,
    })
    .select("id, number")
    .single();
  if (error) {
    console.error("invoice insert failed", error.message);
    return { ok: false };
  }
  if (d.trap) return { ok: true, id: row.id, number: row.number }; // a bot: stored, no lead, no email

  const titles = items.map((i) => i.title).join(" + ");
  await saveLead({
    sessionId: d.sessionId,
    source: "quote",
    name: d.name,
    email: d.email,
    phone: d.phone,
    interest: `${titles} — invoice ${row.number}`,
    language: d.language,
  });

  const lines = [
    `Invoice: ${row.number}`,
    `Name: ${d.name}`,
    `Email: ${d.email}`,
    `Phone / WhatsApp: ${d.phone || "-"}`,
    "",
    ...items.map((i) => `${i.title}: ${i.total === null ? "price on request" : `$${i.total}`}`),
    `Total: ${total === null ? "on request" : `$${total}`}`,
    `Travel date: ${d.travelDate ?? "Not set"}`,
    `Guests: ${d.adults} adults, ${d.children} children, ${d.infants} infants`,
    `Payment: ${method === "cash" ? "Cash on pickup / arrival" : "Bank wire (SWIFT)"}`,
    "",
    `Notes: ${d.notes || "-"}`,
  ];
  const result = await notifyOwner(
    { subject: `New quote request ${row.number}`, text: lines.join("\n"), replyTo: d.email },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `invoice-${row.id}` },
  );
  console.log("owner notification", JSON.stringify(result));
  return { ok: true, id: row.id, number: row.number };
}

export async function loadInvoice(id: string): Promise<InvoiceView | null> {
  const { data, error } = await supabaseAdmin
    .from("invoices")
    .select("id, number, created_at, status, name, email, phone, notes, travel_date, adults, children, infants, items, total, payment_method")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load invoice: ${error.message}`);
  if (!data) return null;
  const settings = await supabaseAdmin.from("site_settings").select("value").eq("key", "bank_details").maybeSingle();
  return {
    id: data.id,
    number: data.number,
    createdAt: data.created_at,
    status: data.status,
    name: data.name,
    email: data.email,
    phone: data.phone,
    notes: data.notes,
    travelDate: data.travel_date,
    adults: data.adults,
    children: data.children,
    infants: data.infants,
    items: parseItems(data.items),
    total: data.total === null ? null : Number(data.total),
    paymentMethod: data.payment_method === "cash" ? "cash" : "swift",
    bankDetails: settings.data?.value ?? "",
  };
}
