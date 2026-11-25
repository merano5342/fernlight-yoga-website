import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/book`, changeFrequency: "daily", priority: 0.8 },
  ];
}
