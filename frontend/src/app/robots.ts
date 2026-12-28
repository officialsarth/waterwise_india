import type { MetadataRoute } from "next";

import { PRIVATE_PATHS, site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...PRIVATE_PATHS] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
