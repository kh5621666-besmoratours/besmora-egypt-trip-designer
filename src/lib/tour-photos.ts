import sharm from "@/assets/sharm.jpg.asset.json";
import hurghada from "@/assets/hurghada.jpg.asset.json";
import alexandria from "@/assets/alexandria.jpg.asset.json";
import fayoum from "@/assets/fayoum.jpg.asset.json";
import giza from "@/assets/giza.jpg.asset.json";
import abusimbel from "@/assets/abusimbel.jpg.asset.json";
import type { TourPhoto } from "./tours";

export const TOUR_PHOTO_URL: Record<TourPhoto, string> = {
  sharm: sharm.url,
  hurghada: hurghada.url,
  alexandria: alexandria.url,
  fayoum: fayoum.url,
  giza: giza.url,
  abusimbel: abusimbel.url,
};
