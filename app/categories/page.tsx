import Link from "next/link";
import { getCategories } from "@/lib/content";

export const metadata = {
  title: "Categories"
};

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <h1>Categories</h1>
          <p>按分类浏览文章。</p>
        </div>
      </section>
      <section>
        <h2 className="section-title">All Categories</h2>
        <div className="taxonomy-list taxonomy-list-large">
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
    </div>
  );
}
