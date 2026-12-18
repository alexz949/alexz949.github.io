// News items and blog posts, read from the Jekyll folders (../_news, ../_posts).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";

const root = path.join(process.cwd(), "..");

export async function markdownToHtml(md: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeKatex)
    .use(rehypeStringify)
    .process(md);
  return String(file);
}

const monthYear = (d: Date) => d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export type NewsItem = { date: string; html: string; sortKey: number };

export async function getNews(): Promise<NewsItem[]> {
  const dir = path.join(root, "_news");
  const items = await Promise.all(
    readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .map(async (f) => {
        const { data, content } = matter(readFileSync(path.join(dir, f), "utf8"));
        const date = new Date(data.date);
        const html = (await markdownToHtml(content)).replace(/<\/?p>/g, "").trim();
        return { date: monthYear(date), html, sortKey: date.getTime() };
      })
  );
  return items.sort((a, b) => b.sortKey - a.sortKey);
}

export type Post = {
  year: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  content: string;
};

export function getPosts(): Post[] {
  const dir = path.join(root, "_posts");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const [, year, , , slug] = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/.exec(f)!;
      const { data, content } = matter(readFileSync(path.join(dir, f), "utf8"));
      const date = new Date(data.date);
      return {
        year,
        slug,
        title: data.title,
        description: data.description ?? "",
        date: date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
        tags: String(data.tags ?? "")
          .split(/\s+/)
          .filter(Boolean),
        content,
      };
    })
    .sort((a, b) => (a.year < b.year ? 1 : -1));
}
