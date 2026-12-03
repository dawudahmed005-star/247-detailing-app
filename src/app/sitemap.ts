import type { MetadataRoute } from "next";
import { AREAS } from "@/lib/areas";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/book", "/quote", "/memberships/join", "/terms", "/privacy", ...AREAS.map((a) => `/areas/${a.slug}`)];
  return pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
