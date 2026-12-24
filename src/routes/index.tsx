import { createFileRoute, Link } from "@tanstack/react-router";
import { TripDesigner } from "@/components/trip/TripDesigner";
import { catalogQuery } from "@/lib/catalog";

const title = "Design Your Own Egypt Trip | Besmora Tours Global USA";
const description =
  "Build a private, flight-based Egypt journey: choose flights and a Nile cruise, add day trips, set dates and guests, and request a custom quote.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tour?: string } => {
    const tour = search["tour"];
    return typeof tour === "string" ? { tour } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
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
  errorComponent: () => (
    <p className="p-10 text-center">
      This page didn't load. <a href="/" className="underline">Try again</a>
    </p>
  ),
  notFoundComponent: () => (
    <p className="p-10 text-center">
      Page not found. <Link to="/" className="underline">Go home</Link>
    </p>
  ),
});

function Index() {
  const { tour } = Route.useSearch();
  return <TripDesigner {...(tour ? { bookedTour: tour } : {})} />;
}
