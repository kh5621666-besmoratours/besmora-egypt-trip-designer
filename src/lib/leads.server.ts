import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";

export interface LeadInput {
  sessionId: string;
  source: "chat" | "quote";
  name?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  interest?: string | undefined;
  language?: string | undefined;
}

const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;
const PHONE = /\+?\d[\d\s().-]{6,}\d/;

/** Email and phone / WhatsApp numbers a visitor typed into free text. */
export function contactsInText(text: string): { email?: string; phone?: string } {
  const email = EMAIL.exec(text)?.[0];
  const phone = PHONE.exec(text.replace(EMAIL, " "))?.[0]?.trim();
  return { ...(email ? { email } : {}), ...(phone ? { phone } : {}) };
}

/** One lead per visitor session; later details fill in or replace earlier ones. Needs an email or a phone. */
export async function saveLead(l: LeadInput): Promise<boolean> {
  const email = l.email?.trim().slice(0, 255);
  const phone = l.phone?.trim().slice(0, 40);
  if (!email && !phone) return false;
  const row: Database["public"]["Tables"]["leads"]["Insert"] = {
    session_id: l.sessionId,
    source: l.source,
    updated_at: new Date().toISOString(),
  };
  if (email) row.email = email;
  if (phone) row.phone = phone;
  const name = l.name?.trim().slice(0, 100);
  if (name) row.name = name;
  const interest = l.interest?.trim().slice(0, 600);
  if (interest) row.interest = interest;
  if (l.language) row.language = l.language;
  const { error } = await supabaseAdmin.from("leads").upsert(row, { onConflict: "session_id" });
  if (error) {
    console.error("lead save failed", error.message);
    return false;
  }
  return true;
}
