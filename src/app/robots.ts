import type { MetadataRoute } from "next";
import { SITE_URL } from "@lib/seo";

/**
 * Crawl rules. The landing page is the only thing worth indexing — `/store` is
 * login-gated and renders client-side (nothing for a crawler to read), and
 * `/api/*` are stateless Riot proxies that must never be indexed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/store", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
