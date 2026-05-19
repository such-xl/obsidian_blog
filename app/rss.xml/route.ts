import { getPosts } from "@/lib/content";
import { getSiteUrl } from "@/lib/format";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const posts = await getPosts();
  const items = posts
    .map((post) => {
      const url = `${siteUrl}/posts/${post.slug}`;

      return `
        <item>
          <title>${escapeXml(post.title)}</title>
          <link>${escapeXml(url)}</link>
          <guid>${escapeXml(url)}</guid>
          <pubDate>${new Date(post.date).toUTCString()}</pubDate>
          <description>${escapeXml(post.summary)}</description>
        </item>
      `;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
    <rss version="2.0">
      <channel>
        <title>Obsidian Blog</title>
        <link>${escapeXml(siteUrl)}</link>
        <description>Posts from an Obsidian-powered blog.</description>
        ${items}
      </channel>
    </rss>
  `;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8"
    }
  });
}
