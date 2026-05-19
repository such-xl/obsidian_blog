import { SearchClient } from "@/components/search-client";
import { getPosts } from "@/lib/content";

export const metadata = {
  title: "Search"
};

export default async function SearchPage() {
  const posts = await getPosts();

  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <h1>Search</h1>
          <p>搜索标题、摘要、标签和分类。</p>
        </div>
      </section>
      <SearchClient posts={posts} />
    </div>
  );
}
