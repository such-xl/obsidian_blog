import Link from "next/link";
import { formatPostDate } from "@/lib/format";
import type { PostSummary } from "@/types/content";

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="post-card">
      <div className="post-meta">
        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
        <Link href={`/categories/${encodeURIComponent(post.category)}`}>{post.category}</Link>
        {post.readingTime ? <span>{post.readingTime}</span> : null}
      </div>
      <h2>
        <Link href={`/posts/${post.slug}`}>{post.title}</Link>
      </h2>
      <p>{post.summary}</p>
      <div className="tag-row">
        {post.tags.map((tag) => (
          <Link className="tag" href={`/tags/${encodeURIComponent(tag)}`} key={tag}>
            {tag}
          </Link>
        ))}
      </div>
    </article>
  );
}
