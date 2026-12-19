import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/deal-offers")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => (await import("@/lib/amazon-creator-offers.server")).offerResponse(request),
    },
  },
});
