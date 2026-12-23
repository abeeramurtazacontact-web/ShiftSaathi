"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * Privacy-friendly, cookie-free pageview beacon hook.
 * Completely disabled (no-op) unless both NEXT_PUBLIC_ANALYTICS_ENDPOINT
 * and NEXT_PUBLIC_ANALYTICS_SITE_ID are configured.
 * Sends only the route pathname and site ID — never query strings, user text, or cookies.
 */
export function AnalyticsHook({
  endpoint,
  siteId,
}: {
  endpoint?: string;
  siteId?: string;
}) {
  const pathname = usePathname();

  React.useEffect(() => {
    if (!endpoint || !siteId || !pathname) return;
    try {
      const payload = JSON.stringify({
        siteId,
        path: pathname,
        ts: Date.now(),
      });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(endpoint, blob);
      } else {
        void fetch(endpoint, {
          method: "POST",
          body: payload,
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          credentials: "omit",
        }).catch(() => {
          // Never interrupt the user if analytics endpoint is unreachable.
        });
      }
    } catch {
      // Fail silently.
    }
  }, [endpoint, siteId, pathname]);

  return null;
}
