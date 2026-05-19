import Link from "next/link";
import { getTags } from "@/lib/content";

export const metadata = {
  title: "Tags"
};

export default async function TagsPage() {
  const tags = await getTags();

  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <h1>Tags</h1>
          <p>按主题浏览文章。</p>
        </div>
      </section>
      <section>
        <h2 className="section-title">All Tags</h2>
        <div className="taxonomy-list taxonomy-list-large">
          {tags.map((tag) => (
            <Link className="taxonomy-link" href={`/tags/${encodeURIComponent(tag.name)}`} key={tag.name}>
              {tag.name} · {tag.count}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
