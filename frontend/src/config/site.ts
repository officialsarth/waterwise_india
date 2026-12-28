import siteConfig from "../../../shared/site.config.json";

import { GUIDES } from "../content/guides.ts";

// The site name lives in shared/site.config.json. Rename the site there and nowhere else.
export const site = {
  name: siteConfig.name,
  shortName: siteConfig.shortName,
  tagline: siteConfig.tagline,
  description: siteConfig.description,
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "en_IN",
} as const;

export type NavLink = { href: string; label: string };

export const NAV: NavLink[] = [
  { href: "/analyzer", label: "Analyzer" },
  { href: "/public-data", label: "Public data" },
  { href: "/guides", label: "Guides" },
  { href: "/methodology", label: "Methodology" },
];

export const FOOTER_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "Tools",
    links: [
      { href: "/analyzer", label: "Analyzer" },
      { href: "/public-data", label: "Public data" },
      { href: "/guides", label: "Guides" },
    ],
  },
  {
    title: "Reference",
    links: [
      { href: "/health-and-guidelines", label: "Health and guidelines" },
      { href: "/methodology", label: "Methodology" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms and conditions" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];

/** Public pages listed in sitemap.xml. Pages behind sign in are left out on purpose. */
export const SITEMAP_PATHS: string[] = [
  "/",
  "/analyzer",
  "/public-data",
  "/guides",
  ...GUIDES.map((g) => `/guides/${g.slug}`),
  "/health-and-guidelines",
  "/methodology",
  "/about",
  "/contact",
  "/terms",
  "/privacy",
];

/** Paths that robots.txt asks crawlers to skip. */
export const PRIVATE_PATHS = ["/dashboard", "/add-sample", "/sign-in", "/sign-up", "/api/"] as const;
