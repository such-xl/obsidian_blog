import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <h1>Page not found.</h1>
          <p>这个页面不存在，或者对应的内容源还没有发布。</p>
        </div>
      </section>
      <p>
        <Link className="taxonomy-link" href="/">
          返回首页
        </Link>
      </p>
    </div>
  );
}
