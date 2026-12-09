import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.VERCEL_ENV !== "production") return [];
  return [{ url: SITE_ORIGIN, changeFrequency: "yearly", priority: 1 }];
}
