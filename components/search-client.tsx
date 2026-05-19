"use client";

import { useMemo, useState } from "react";
import { PostCard } from "@/components/post-card";
import type { PostSummary } from "@/types/content";

export function SearchClient({ posts }: { posts: PostSummary[] }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalizedQuery) {
      return posts;
    }

    return posts.filter((post) => {
      const searchableText = [post.title, post.summary, post.category, ...post.tags].join(" ").toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [normalizedQuery, posts]);

  return (
    <section>
      <div className="search-bar">
        <label htmlFor="search-input">Search posts</label>
        <input
          id="search-input"
          name="q"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="标题、摘要、标签或分类"
          type="search"
          value={query}
        />
      </div>

      <h2 className="section-title">{results.length} Results</h2>
      {results.length > 0 ? (
        <div className="post-list">
          {results.map((post) => (
            <PostCard post={post} key={post.slug} />
          ))}
        </div>
      ) : (
        <div className="empty-state">没有匹配的文章。</div>
      )}
    </section>
  );
}
