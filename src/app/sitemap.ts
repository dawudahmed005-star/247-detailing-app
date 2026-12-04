import type { MetadataRoute } from "next";
import { AREAS } from "@/lib/areas";
import { SEO_SERVICES } from "@/lib/seoServices";
import { site } from "@/lib/site";
import { POSTS } from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/book", "/quote", "/memberships/join", "/terms", "/privacy", "/services", "/compare", "/about", "/contact", "/gift-vouchers", "/areas", "/blog", ...POSTS.map((p) => `/blog/${p.slug}`), ...SEO_SERVICES.map((s) => `/services/${s.slug}`), ...AREAS.map((a) => `/areas/${a.slug}`)];
  return pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
