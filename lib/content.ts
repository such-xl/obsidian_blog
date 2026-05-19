import { mockPosts } from "@/lib/mock-content";
import type { Post, PostSummary, TaxonomyItem } from "@/types/content";

const revalidateSeconds = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 300);

function getContentBaseUrl() {
  return process.env.CONTENT_BASE_URL?.trim().replace(/\/$/, "");
}

async function fetchJson<T>(path: string): Promise<T | null> {
  const baseUrl = getContentBaseUrl();

  if (!baseUrl) {
    return null;
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      headers: {
        accept: "application/json"
      },
      next: {
        revalidate: revalidateSeconds
      }
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function byNewestPost(left: PostSummary, right: PostSummary) {
  return new Date(right.date).getTime() - new Date(left.date).getTime();
}

function toSummary(post: Post): PostSummary {
  const { contentHtml: _contentHtml, ...summary } = post;
  return summary;
}

export async function getPosts(): Promise<PostSummary[]> {
  const remotePosts = await fetchJson<PostSummary[]>("/posts.json");
  const posts = remotePosts ?? (getContentBaseUrl() ? [] : mockPosts.map(toSummary));

  return [...posts].sort(byNewestPost);
}

export async function getPost(slug: string): Promise<Post | null> {
  const post = await fetchJson<Post>(`/posts/${encodeURIComponent(slug)}.json`);

  if (post) {
    return post;
  }

  if (getContentBaseUrl()) {
    return null;
  }

  return mockPosts.find((item) => item.slug === slug) ?? null;
}

export async function getTags(): Promise<TaxonomyItem[]> {
  const posts = await getPosts();
  const counts = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name));
}

export async function getCategories(): Promise<TaxonomyItem[]> {
  const posts = await getPosts();
  const counts = new Map<string, number>();

  for (const post of posts) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name));
}

export async function getPostsByTag(tag: string): Promise<PostSummary[]> {
  const posts = await getPosts();
  const normalizedTag = tag.toLowerCase();

  return posts.filter((post) => post.tags.some((item) => item.toLowerCase() === normalizedTag));
}

export async function getPostsByCategory(category: string): Promise<PostSummary[]> {
  const posts = await getPosts();
  const normalizedCategory = category.toLowerCase();

  return posts.filter((post) => post.category.toLowerCase() === normalizedCategory);
}
