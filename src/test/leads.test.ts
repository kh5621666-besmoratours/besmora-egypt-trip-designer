import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
const { contactsInText } = await import("@/lib/leads.server");

describe("lead capture from chat text", () => {
  it("finds an email and a phone / WhatsApp number", () => {
    expect(contactsInText("I'm Sara, WhatsApp +1 (505) 423-8484, mail sara@example.com")).toEqual({
      email: "sara@example.com",
      phone: "+1 (505) 423-8484",
    });
  });
  it("ignores messages without contact details", () => {
    expect(contactsInText("2 adults in March for 5 days")).toEqual({});
  });
});
