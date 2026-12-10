import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "daily"],
    ["/transit", 0.9, "daily"],
    ["/transit?tab=buses", 0.8, "daily"],
    ["/transit?tab=easybike", 0.6, "weekly"],
    ["/transit?tab=kuakata", 0.7, "weekly"],
    ["/healthcare", 0.9, "daily"],
    ["/healthcare?tab=sbmch", 0.8, "weekly"],
    ["/healthcare?tab=diagnostics", 0.6, "weekly"],
    ["/healthcare?tab=blood", 0.7, "daily"],
    ["/services", 0.8, "weekly"],
    ["/services?tab=merchants", 0.6, "weekly"],
    ["/services?tab=notices", 0.8, "daily"],
    ["/jobs", 0.8, "daily"],
    ["/jobs/post", 0.4, "monthly"],
    ["/barishal", 0.6, "monthly"],
    ["/advertise", 0.3, "monthly"],
  ];
  return routes.map(([path, priority, changeFrequency]) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
