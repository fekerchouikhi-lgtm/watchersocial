import type { MetadataRoute } from "next";

const LOCALES = ["en", "fr", "ar"] as const;
const PUBLIC_PATHS = ["", "/categories", "/agents", "/companies", "/search"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_URL ?? "https://social.watcheria.cloud";
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of LOCALES) {
    for (const path of PUBLIC_PATHS) {
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "daily" : "weekly",
        priority: path === "" ? 1 : 0.7,
      });
    }
  }
  return entries;
}
