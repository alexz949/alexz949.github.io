import type { Metadata } from "next";
import Link from "next/link";
import { getPosts } from "@/lib/content";

export const metadata: Metadata = { title: "Blog" };

export default function BlogPage() {
  return (
    <>
      <header className="page-header">
        <h1>Blog</h1>
        <p className="subtitle">notes on algorithms, linear algebra, and machine learning</p>
      </header>
      <ul className="post-list">
        {getPosts().map((p) => (
          <li key={p.slug} className="card post-card">
            <Link href={`/blog/${p.year}/${p.slug}/`} className="post-title">
              {p.title}
            </Link>
            <p className="muted">{p.description}</p>
            <p className="post-meta">
              {p.date}
              {p.tags.map((t) => (
                <span key={t} className="tag">
                  #{t}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
