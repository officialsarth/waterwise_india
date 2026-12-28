import type { MetadataRoute } from "next";

import { SITEMAP_PATHS, site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({
    url: `${site.url}${path === "/" ? "" : path}`,
    changeFrequency: path === "/public-data" ? "daily" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
