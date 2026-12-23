import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Catalog, ItineraryStop } from "./tours";

export function parseStops(v: unknown): ItineraryStop[] | null {
  if (!Array.isArray(v)) return null;
  const out: ItineraryStop[] = [];
  for (const x of v) {
    if (typeof x !== "object" || x === null) continue;
    const o = x as Record<string, unknown>;
    const label = o["label"];
    const title = o["title"];
    const text = o["text"];
    if (typeof label === "string" && typeof title === "string" && typeof text === "string")
      out.push({ label, title, text });
  }
  return out.length ? out : null;
}

export async function loadCatalog(): Promise<Catalog> {
  const [tours, settings] = await Promise.all([
    supabaseAdmin
      .from("tours")
      .select("slug, adult_price, child_price, infant_price, gallery, overview, itinerary, included, excluded")
      .order("sort_order"),
    supabaseAdmin.from("site_settings").select("key, value"),
  ]);
  if (tours.error) throw new Error(`Could not load tours: ${tours.error.message}`);
  if (settings.error) throw new Error(`Could not load settings: ${settings.error.message}`);
  return {
    tours: tours.data.map((r) => ({
      slug: r.slug,
      adult: Number(r.adult_price),
      child: r.child_price === null ? null : Number(r.child_price),
      infant: r.infant_price === null ? null : Number(r.infant_price),
      gallery: r.gallery,
      overview: r.overview,
      itinerary: parseStops(r.itinerary),
      included: r.included,
      excluded: r.excluded,
    })),
    bankDetails: settings.data.find((s) => s.key === "bank_details")?.value ?? "",
  };
}
