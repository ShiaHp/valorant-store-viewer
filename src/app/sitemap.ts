import type { MetadataRoute } from "next";
import { SITE_URL } from "@lib/seo";

/**
 * Sitemap. Only the public landing page is listed; `/store` is gated and not
 * indexable, so it is intentionally omitted.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
