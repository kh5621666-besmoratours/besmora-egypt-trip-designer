import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askConcierge } from "./concierge.server";

const input = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(40),
  selections: z.string().max(600),
});

export const sendConciergeMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => askConcierge(data.messages, data.selections));
