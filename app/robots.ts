import type { MetadataRoute } from "next";
import { getPublicConfig } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicConfig().siteUrl.replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/dashboard", "/api/", "/moves/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
