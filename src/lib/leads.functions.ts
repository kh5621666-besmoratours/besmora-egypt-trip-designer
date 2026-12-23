import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { saveLead } from "./leads.server";
import { LANG_IDS } from "./i18n";

const input = z.object({
  sessionId: z.string().uuid(),
  name: z.string().trim().max(100),
  email: z.string().trim().max(255),
  phone: z.string().trim().max(40),
  interest: z.string().trim().max(600),
  language: z.enum(LANG_IDS),
});

/** Saves contact details typed into the quote form, even if the visitor never submits it. */
export const captureLead = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => {
    const email = z.string().email().safeParse(data.email).success ? data.email : undefined;
    const phone = data.phone.replace(/\D/g, "").length >= 7 ? data.phone : undefined;
    const saved = await saveLead({ ...data, email, phone, source: "quote" });
    return { saved };
  });
