import type { Metadata } from "next";
import { PostCard } from "@/components/post-card";
import { getCategories, getPostsByCategory } from "@/lib/content";

type PageProps = {
  params: Promise<{
    category: string;
  }>;
};

export async function generateStaticParams() {
  const categories = await getCategories();

  return categories.map((category) => ({
    category: category.name
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const categoryName = decodeURIComponent(category);

  return {
    title: `Category: ${categoryName}`
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const categoryName = decodeURIComponent(category);
  const posts = await getPostsByCategory(categoryName);

  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <h1>{categoryName}</h1>
          <p>{posts.length} 篇分类文章。</p>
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
