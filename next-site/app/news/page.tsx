import type { Metadata } from "next";
import { getNews } from "@/lib/content";

export const metadata: Metadata = { title: "News" };

export default async function NewsPage() {
  const news = await getNews();
  return (
    <>
      <header className="page-header">
        <h1>News</h1>
      </header>
      <table className="news">
        <tbody>
          {news.map((n) => (
            <tr key={n.sortKey}>
              <th scope="row">{n.date}</th>
              <td dangerouslySetInnerHTML={{ __html: n.html }} />
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
