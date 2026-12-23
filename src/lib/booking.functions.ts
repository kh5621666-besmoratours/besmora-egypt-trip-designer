import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createInvoice, loadInvoice } from "./booking.server";
import { LANG_IDS } from "./i18n";
import { TOUR_SLUGS } from "./tours";

const input = z.object({
  sessionId: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40),
  notes: z.string().trim().max(1000),
  slugs: z.array(z.enum(TOUR_SLUGS)).min(1).max(3),
  travelDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  adults: z.number().int().min(1).max(20),
  children: z.number().int().min(0).max(20),
  infants: z.number().int().min(0).max(20),
  chatDetails: z.object({
    dates: z.string().max(200),
    guests: z.string().max(200),
    destinations: z.array(z.string().max(80)).max(8),
    preferences: z.array(z.string().max(200)).max(8),
  }),
  language: z.enum(LANG_IDS),
  trap: z.string().max(200),
});

export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => createInvoice(data));

/** An invoice is reachable only by its unguessable id, which the client receives after booking. */
export const getInvoice = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => loadInvoice(data.id));
