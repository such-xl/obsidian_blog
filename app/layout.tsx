import type { Metadata } from "next";
import Link from "next/link";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Obsidian Blog",
    template: "%s | Obsidian Blog"
  },
  description: "A Next.js frontend for an Obsidian-powered blog."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            Obsidian Blog
          </Link>
          <nav className="site-nav" aria-label="Primary navigation">
            <Link href="/">Posts</Link>
            <Link href="/search">Search</Link>
            <Link href="/tags">Tags</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/rss.xml">RSS</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
