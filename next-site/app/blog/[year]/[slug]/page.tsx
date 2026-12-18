import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPosts, markdownToHtml } from "@/lib/content";

type Params = { year: string; slug: string };

export function generateStaticParams(): Params[] {
  return getPosts().map(({ year, slug }) => ({ year, slug }));
}

const find = (p: Params) => getPosts().find((x) => x.year === p.year && x.slug === p.slug);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const post = find(await params);
  return post ? { title: post.title, description: post.description } : {};
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const post = find(await params);
  if (!post) notFound();
  const html = await markdownToHtml(post.content);
  return (
    <article>
      <header className="page-header">
        <h1>{post.title}</h1>
        <p className="post-meta">
          {post.date}
          {post.tags.map((t) => (
            <span key={t} className="tag">
              #{t}
            </span>
          ))}
        </p>
      </header>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
