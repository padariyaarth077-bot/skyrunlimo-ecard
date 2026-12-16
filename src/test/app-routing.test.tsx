import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { firstRideQrUrl } from "@/lib/business";

import { routeTree } from "@/routeTree.gen";
import { Route as cardRoute } from "@/routes/index";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("opens the offer for the campaign QR without opting the business card into it", () => {
    const origin = "http://127.0.0.1:5177";
    const validatedSearch = (href: string) => {
      const url = new URL(href, origin);
      const validate = cardRoute.options.validateSearch;
      if (typeof validate !== "function") throw new Error("Missing card search validator");
      return validate(Object.fromEntries(url.searchParams));
    };
    expect(validatedSearch(firstRideQrUrl(origin))).toEqual({ offer: "first-ride" });
    expect(validatedSearch("/")).toEqual({});
    expect(validatedSearch("/?offer=other")).toEqual({});
  });
});
