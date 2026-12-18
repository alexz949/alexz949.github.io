import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

// Written to sitemap.xml at build time.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/papers/", "/news/", "/blog/", "/cv/"];
  const posts = getPosts().map((post) => `/blog/${post.year}/${post.slug}/`);
  return [...pages, ...posts].map((path) => ({ url: SITE_URL + path }));
}
