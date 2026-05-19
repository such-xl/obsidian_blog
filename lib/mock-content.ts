import type { Post } from "@/types/content";

export const mockPosts: Post[] = [
  {
    title: "Obsidian 博客前端接入说明",
    slug: "obsidian-blog-content-source",
    date: "2026-05-18",
    summary: "这个示例用于在远程 JSON 内容源接入前验证博客首页、详情页、标签页和分类页。",
    tags: ["Obsidian", "Next.js"],
    category: "技术分享",
    readingTime: "3 min",
    contentHtml: `
      <p>当前页面来自本地 mock 数据。配置 <code>CONTENT_BASE_URL</code> 后，前端会优先读取远程 JSON 内容源。</p>
      <h2>内容源约定</h2>
      <p>首页读取 <code>/posts.json</code>，文章详情读取 <code>/posts/[slug].json</code>。前端不直接解析 Obsidian Markdown。</p>
      <h2>下一步</h2>
      <p>在 Obsidian 内容仓库中生成同样结构的 JSON，并把公开地址配置到前端环境变量。</p>
    `
  },
  {
    title: "第一版博客架构",
    slug: "first-version-blog-architecture",
    date: "2026-05-17",
    summary: "把写作、内容处理和网站展示分成三层，让后续迁移内容源或更换前端更轻。",
    tags: ["Architecture", "Next.js"],
    category: "项目记录",
    readingTime: "4 min",
    contentHtml: `
      <p>第一版只需要让链路跑通：Obsidian 写作，内容仓库生成 JSON，Next.js 前端读取 JSON。</p>
      <p>数据库、评论、全文搜索和图片 CDN 都可以等基础链路稳定后再加入。</p>
    `
  }
];
