import { createServerFn } from "@tanstack/react-start";
import { loadCatalog } from "./catalog.server";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => loadCatalog());
