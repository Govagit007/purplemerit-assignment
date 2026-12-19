import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Public pages are crawlable; the dashboard and sign-up steps are private (they also carry noindex).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/signin", "/onboarding", "/home", "/bookings", "/messages", "/analytics", "/brands", "/dm-automation", "/scheduling", "/wallet", "/learn"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
