import { describe, expect, it } from "vitest";
import { buildRouteSlug, parseRouteSlug } from "@/lib/route-slugs";

describe("route-slugs", () => {
  it("round-trips supported city pairs", () => {
    const slug = buildRouteSlug("Lahore", "Islamabad");
    expect(slug).toBe("lahore-to-islamabad");
    expect(parseRouteSlug(slug)).toEqual({
      fromCity: "Lahore",
      toCity: "Islamabad",
    });
  });

  it("returns null for invalid or unsupported city slugs", () => {
    expect(parseRouteSlug("narnia-to-lahore")).toBeNull();
    expect(parseRouteSlug("onlyonecity")).toBeNull();
  });
});
