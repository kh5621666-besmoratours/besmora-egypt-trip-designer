import { useSession } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { parseItems, type InvoiceItem } from "./booking.server";
import { loadCatalog } from "./catalog.server";
import type { Catalog } from "./tours";

type AdminSession = { admin?: boolean };

// Built per call: env is injected per request. SameSite=None so the preview iframe keeps the cookie.
function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"] ?? "",
    name: "besmora-admin",
    maxAge: 60 * 60 * 12,
    cookie: { httpOnly: true, secure: true, sameSite: "none" as const, path: "/" },
  };
}

export function adminConfigured(): boolean {
  return Boolean(process.env["ADMIN_PASSWORD"]) && (process.env["SESSION_SECRET"] ?? "").length >= 32;
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const session = await useSession<AdminSession>(sessionConfig());
  return session.data.admin === true;
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Unauthorized");
}

export async function login(password: string): Promise<boolean> {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected || !adminConfigured()) return false;
  const a = createHash("sha256").update(password, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  if (!timingSafeEqual(a, b)) return false;
  const session = await useSession<AdminSession>(sessionConfig());
  await session.update({ admin: true });
  return true;
}

export async function logout(): Promise<void> {
  const session = await useSession<AdminSession>(sessionConfig());
  await session.clear();
}

export type AdminInvoice = {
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
  paymentMethod: string;
};

export type AdminLead = {
  id: string;
  updatedAt: string;
  source: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  interest: string | null;
  language: string | null;
  notes: string;
};

export type AdminData = { invoices: AdminInvoice[]; leads: AdminLead[]; catalog: Catalog };

export async function loadAdminData(): Promise<AdminData> {
  const [inv, leads, catalog] = await Promise.all([
    supabaseAdmin
      .from("invoices")
      .select("id, number, created_at, status, name, email, phone, notes, travel_date, adults, children, infants, items, total, payment_method")
      .order("created_at", { ascending: false })
      .limit(200),
    supabaseAdmin
      .from("leads")
      .select("id, updated_at, source, name, email, phone, interest, language, follow_up_notes")
      .order("updated_at", { ascending: false })
      .limit(200),
    loadCatalog(),
  ]);
  if (inv.error) throw new Error(inv.error.message);
  if (leads.error) throw new Error(leads.error.message);
  return {
    invoices: inv.data.map((r) => ({
      id: r.id,
      number: r.number,
      createdAt: r.created_at,
      status: r.status,
      name: r.name,
      email: r.email,
      phone: r.phone,
      notes: r.notes,
      travelDate: r.travel_date,
      adults: r.adults,
      children: r.children,
      infants: r.infants,
      items: parseItems(r.items),
      total: r.total === null ? null : Number(r.total),
      paymentMethod: r.payment_method,
    })),
    leads: leads.data.map((r) => ({
      id: r.id,
      updatedAt: r.updated_at,
      source: r.source,
      name: r.name,
      email: r.email,
      phone: r.phone,
      interest: r.interest,
      language: r.language,
      notes: r.follow_up_notes,
    })),
    catalog,
  };
}

export async function setInvoiceStatus(id: string, status: string): Promise<void> {
  const { error } = await supabaseAdmin.from("invoices").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function setLeadNotes(id: string, notes: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("leads")
    .update({ follow_up_notes: notes })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export type TourEdit = {
  slug: string;
  adult: number;
  child: number | null;
  infant: number | null;
  gallery: string[];
  overview: string[];
  itinerary: { label: string; title: string; text: string }[];
  included: string[];
  excluded: string[];
};

export async function saveTourEdit(t: TourEdit): Promise<void> {
  const { error } = await supabaseAdmin
    .from("tours")
    .update({
      adult_price: t.adult,
      child_price: t.child,
      infant_price: t.infant,
      gallery: t.gallery,
      overview: t.overview.length ? t.overview : null,
      itinerary: t.itinerary.length ? t.itinerary : null,
      included: t.included.length ? t.included : null,
      excluded: t.excluded.length ? t.excluded : null,
      updated_at: new Date().toISOString(),
    })
    .eq("slug", t.slug);
  if (error) throw new Error(error.message);
}

export async function saveBank(value: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("site_settings")
    .upsert({ key: "bank_details", value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(error.message);
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function storeTourImage(file: File): Promise<string> {
  const ext = EXT[file.type];
  if (!ext || file.size > 5 * 1024 * 1024) throw new Error("Use a JPG, PNG or WebP image under 5 MB.");
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabaseAdmin.storage
    .from("tour-images")
    .upload(path, await file.arrayBuffer(), { contentType: file.type });
  if (error) throw new Error(error.message);
  return supabaseAdmin.storage.from("tour-images").getPublicUrl(path).data.publicUrl;
}
