import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { handleConcierge } from "./concierge.server";
import { LANG_IDS } from "./i18n";

const input = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(40),
  selections: z.string().max(600),
  sessionId: z.string().uuid(),
  language: z.enum(LANG_IDS),
});

export const sendConciergeMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => handleConcierge(data));
