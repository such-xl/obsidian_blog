import Link from "next/link";
import { PostCard } from "@/components/post-card";
import { getCategories, getPosts, getTags } from "@/lib/content";

export default async function HomePage() {
  const [posts, tags, categories] = await Promise.all([getPosts(), getTags(), getCategories()]);

  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <h1>Notes, essays, and technical records.</h1>
          <p>由 Obsidian 内容源驱动的个人博客前端。</p>
        </div>
        <div className="hero-meta">
          <span>{posts.length} 篇文章</span>
          <span>{tags.length} 个标签</span>
          <span>{categories.length} 个分类</span>
        </div>
      </section>

      <div className="content-grid">
        <section>
          <h2 className="section-title">Latest Posts</h2>
          {posts.length > 0 ? (
            <div className="post-list">
              {posts.map((post) => (
                <PostCard post={post} key={post.slug} />
              ))}
            </div>
          ) : (
            <div className="empty-state">还没有可展示的文章。</div>
          )}
        </section>

        <aside className="sidebar">
          <section className="sidebar-section">
            <h2>Tags</h2>
            <div className="taxonomy-list">
              {tags.map((tag) => (
                <Link className="taxonomy-link" href={`/tags/${encodeURIComponent(tag.name)}`} key={tag.name}>
                  {tag.name} · {tag.count}
                </Link>
              ))}
            </div>
          </section>
          <section className="sidebar-section">
            <h2>Categories</h2>
            <div className="taxonomy-list">
              {categories.map((category) => (
                <Link
                  className="taxonomy-link"
                  href={`/categories/${encodeURIComponent(category.name)}`}
                  key={category.name}
                >
                  {category.name} · {category.count}
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
