import type { MetadataRoute } from "next";
import { getCategories, getPosts, getTags } from "@/lib/content";
import { getSiteUrl } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [posts, tags, categories] = await Promise.all([getPosts(), getTags(), getCategories()]);

  return [
    {
      url: siteUrl,
      lastModified: new Date()
    },
    {
      url: `${siteUrl}/tags`,
      lastModified: new Date()
    },
    {
      url: `${siteUrl}/categories`,
      lastModified: new Date()
    },
    ...posts.map((post) => ({
      url: `${siteUrl}/posts/${post.slug}`,
      lastModified: new Date(post.date)
    })),
    ...tags.map((tag) => ({
      url: `${siteUrl}/tags/${encodeURIComponent(tag.name)}`,
      lastModified: new Date()
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/categories/${encodeURIComponent(category.name)}`,
      lastModified: new Date()
    }))
  ];
}
