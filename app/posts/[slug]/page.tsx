import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article-body";
import { transformCallouts } from "@/lib/callouts";
import { getPost, getPosts } from "@/lib/content";
import { formatPostDate } from "@/lib/format";
import { highlightCodeBlocks } from "@/lib/highlight";
import { renderMathInHtml } from "@/lib/math";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const posts = await getPosts();

  return posts.map((post) => ({
    slug: post.slug
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.summary
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="article">
      <header className="article-header">
        <div className="post-meta">
          <Link href={`/categories/${encodeURIComponent(post.category)}`}>{post.category}</Link>
          <time dateTime={post.date}>{formatPostDate(post.date, "long")}</time>
          {post.readingTime ? <span>{post.readingTime}</span> : null}
        </div>
        <h1>{post.title}</h1>
        <p>{post.summary}</p>
        <div className="tag-row">
          {post.tags.map((tag) => (
            <Link className="tag" href={`/tags/${encodeURIComponent(tag)}`} key={tag}>
              {tag}
            </Link>
          ))}
        </div>
      </header>
      <ArticleBody contentHtml={highlightCodeBlocks(renderMathInHtml(transformCallouts(post.contentHtml)))} />
    </article>
  );
}
