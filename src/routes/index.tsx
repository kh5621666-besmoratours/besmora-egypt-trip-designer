import { createFileRoute } from "@tanstack/react-router";
import { TripDesigner } from "@/components/trip/TripDesigner";

const title = "Design Your Own Egypt Trip | Besmora Tours Global USA";
const description =
  "Build a private, flight-based Egypt journey: choose flights and a Nile cruise, add day trips, set dates and guests, and request a custom quote.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tour?: string } => {
    const tour = search["tour"];
    return typeof tour === "string" ? { tour } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { tour } = Route.useSearch();
  return <TripDesigner {...(tour ? { bookedTour: tour } : {})} />;
}
