import type { Metadata } from "next";
import { PostCard } from "@/components/post-card";
import { getPostsByTag, getTags } from "@/lib/content";

type PageProps = {
  params: Promise<{
    tag: string;
  }>;
};

export async function generateStaticParams() {
  const tags = await getTags();

  return tags.map((tag) => ({
    tag: tag.name
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params;
  const tagName = decodeURIComponent(tag);

  return {
    title: `Tag: ${tagName}`
  };
}

export default async function TagPage({ params }: PageProps) {
  const { tag } = await params;
  const tagName = decodeURIComponent(tag);
  const posts = await getPostsByTag(tagName);

  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <h1>{tagName}</h1>
          <p>{posts.length} 篇相关文章。</p>
        </div>
      </section>

      <section>
        <h2 className="section-title">Posts</h2>
        <div className="post-list">
          {posts.map((post) => (
            <PostCard post={post} key={post.slug} />
          ))}
        </div>
      </section>
    </div>
  );
}
