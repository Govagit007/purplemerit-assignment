import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// The landing page plus the demo creator's public site and booking page (the only creator with real content).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/aanya`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/aanya/book`, changeFrequency: "weekly", priority: 0.7 },
  ];
}
