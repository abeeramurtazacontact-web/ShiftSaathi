import type { MetadataRoute } from "next";
import { getPublicConfig } from "@/lib/config";
import { fetchRouteQuoteCounts } from "@/lib/data";
import { MIN_QUOTES_FOR_STATS } from "@/lib/rate-cards";
import { buildRouteSlug } from "@/lib/route-slugs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getPublicConfig().siteUrl.replace(/\/+$/, "");
  const now = new Date();

  const staticPaths = [
    "",
    "/estimate",
    "/share-quote",
    "/cost",
    "/quote-coach",
    "/true-cost",
    "/inventory",
    "/roommates",
    "/home-hunt",
    "/run-sheet",
    "/for-movers",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${baseUrl}${p}`,
    lastModified: now,
    changeFrequency: p === "" || p === "/cost" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/estimate" || p === "/share-quote" ? 0.9 : 0.6,
  }));

  // Only include programmatic route pages that have >= 5 approved quotes.
  const counts = await fetchRouteQuoteCounts();
  for (const row of counts) {
    if (row.quote_count >= MIN_QUOTES_FOR_STATS) {
      entries.push({
        url: `${baseUrl}/cost/${buildRouteSlug(row.city_from, row.city_to)}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  }

  return entries;
}
