import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  adminConfigured,
  isAdmin,
  loadAdminData,
  login,
  logout,
  requireAdmin,
  saveBank,
  saveTourEdit,
  setInvoiceStatus,
  setLeadNotes,
  storeTourImage,
  type AdminData,
} from "./admin.server";
import { TOUR_SLUGS } from "./tours";

export type AdminState = { state: "unconfigured" } | { state: "locked" } | ({ state: "open" } & AdminData);

export const getAdminState = createServerFn({ method: "GET" }).handler(async (): Promise<AdminState> => {
  if (!adminConfigured()) return { state: "unconfigured" };
  if (!(await isAdmin())) return { state: "locked" };
  return { state: "open", ...(await loadAdminData()) };
});

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => ({ ok: await login(data.password) }));

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  await logout();
  return { ok: true };
});

export const updateInvoiceStatus = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ id: z.string().uuid(), status: z.enum(["pending", "sent", "paid", "cash"]) }).parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    await setInvoiceStatus(data.id, data.status);
    return { ok: true };
  });

export const updateLeadNotes = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid(), notes: z.string().max(4000) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    await setLeadNotes(data.id, data.notes);
    return { ok: true };
  });

const line = z.string().trim().min(1).max(600);
const price = z.number().min(0).max(1_000_000);
const tourEdit = z.object({
  slug: z.enum(TOUR_SLUGS),
  adult: price,
  child: price.nullable(),
  infant: price.nullable(),
  gallery: z
    .array(z.string().trim().max(600).regex(/^(https:\/\/|\/__l5e\/)/))
    .max(6),
  overview: z.array(line).max(8),
  itinerary: z.array(z.object({ label: z.string().trim().min(1).max(40), title: line, text: z.string().trim().max(600) })).max(20),
  included: z.array(line).max(20),
  excluded: z.array(line).max(20),
});

export const updateTour = createServerFn({ method: "POST" })
  .inputValidator((d) => tourEdit.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    await saveTourEdit(data);
    return { ok: true };
  });

export const updateBankDetails = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ value: z.string().max(2000) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    await saveBank(data.value);
    return { ok: true };
  });

export const uploadTourImage = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Invalid upload");
    return d;
  })
  .handler(async ({ data }) => {
    await requireAdmin();
    const file = data.get("file");
    if (!(file instanceof File)) throw new Error("Invalid upload");
    return { url: await storeTourImage(file) };
  });
