import type { MetadataRoute } from "next";
import { HEALTHCARE_SEO, JOBS_SEO, SERVICES_SEO, TRANSIT_SEO, hubTabPaths } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

type Freq = MetadataRoute.Sitemap[number]["changeFrequency"];

/**
 * Every URL here is its own canonical (see src/lib/seo.ts), including the ?tab= pages.
 * No lastModified: a build date on every URL tells crawlers nothing and teaches them to ignore it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const hub = (h: typeof TRANSIT_SEO, priority: number, changeFrequency: Freq): [string, number, Freq][] => [
    [h.path, priority, changeFrequency],
    ...hubTabPaths(h).map((p): [string, number, Freq] => [p, Math.round((priority - 0.1) * 10) / 10, changeFrequency]),
  ];
  const routes: [string, number, Freq][] = [
    ["/", 1, "daily"],
    ...hub(TRANSIT_SEO, 0.9, "daily"),
    ...hub(HEALTHCARE_SEO, 0.9, "daily"),
    ...hub(SERVICES_SEO, 0.8, "weekly"),
    ...hub(JOBS_SEO, 0.8, "daily"),
    ["/jobs/post", 0.4, "monthly"],
    ["/barishal", 0.6, "monthly"],
    ["/about", 0.5, "monthly"],
    ["/advertise", 0.3, "monthly"],
    ["/privacy", 0.2, "yearly"],
    ["/terms", 0.2, "yearly"],
  ];
  return routes.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, changeFrequency, priority }));
}
