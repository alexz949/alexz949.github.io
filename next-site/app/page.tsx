import Link from "next/link";
import PaperBoxes from "@/components/PaperBoxes";
import { CvIcon, GitHubIcon, MailIcon, ScholarIcon } from "@/components/Icons";
import { getPapers } from "@/lib/bib";
import { getNews, getPosts } from "@/lib/content";

const NEWS_ON_HOME = 5;

/** Section title on the left, a link to the full page on the right. */
function SectionHeader({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      <Link className="cta" href={href}>
        {more}
      </Link>
    </div>
  );
}

export default async function Home() {
  const news = (await getNews()).slice(0, NEWS_ON_HOME);
  const papers = getPapers().filter((p) => p.selected);
  const posts = getPosts().slice(0, 3);

  return (
    <>
      <header className="page-header">
        <h1 className="name">Lixun (Alex) Zhang</h1>
        <p className="subtitle">M.S. student in Computer Science, Duke University</p>
      </header>

      <div className="intro">
        <aside className="profile">
          <div className="profile-frame">
            <img src="/assets/img/prof_pic.jpg" alt="Lixun (Alex) Zhang" />
          </div>
          <div className="profile-links">
            <a href="mailto:zhanglixun67@gmail.com" title="Email">
              <MailIcon />
            </a>
            <a href="https://github.com/alexz949" title="GitHub" target="_blank" rel="noopener noreferrer">
              <GitHubIcon />
            </a>
            <a href="https://scholar.google.com/citations?user=lcFgmFEAAAAJ" title="Google Scholar" target="_blank" rel="noopener noreferrer">
              <ScholarIcon />
            </a>
            <a href="/assets/pdf/Lixun_Zhang_CV.pdf" title="CV" target="_blank">
              <CvIcon />
            </a>
          </div>
        </aside>

        <div className="bio">
          <p>
            I&apos;m a second-year M.S. student in the Department of Computer Science at <strong>Duke University</strong>, where I am a member of the{" "}
            <a href="https://cei.pratt.duke.edu/">CEI Lab</a> advised by <a href="https://ece.duke.edu/people/yiran-chen/">Prof. Yiran Chen</a>.
          </p>
          <p>
            My research interests lie in <strong>numerical linear algebra</strong> and <strong>efficient algorithms for foundation models</strong>,
            with an emphasis on structured computation and parallel algorithms. I enjoy finding cool structures and playing matrix tricks on them :)
          </p>
          <p>
            I obtained a B.S. in Computer Science and Statistical Science from <strong>Wake Forest University</strong>, where I was fortunate to
            conduct undergraduate research advised by <a href="https://users.wfu.edu/ballard/">Dr. Grey Ballard</a>. Much of my work there focused on
            numerical linear algebra and <strong>tensor decompositions</strong>.
          </p>
        </div>
      </div>

      <section>
        <SectionHeader title="News" href="/news/" more="All news" />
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
      </section>

      <section>
        <SectionHeader title="Selected Papers" href="/papers/" more="All papers" />
        <PaperBoxes papers={papers} />
      </section>

      <section>
        <SectionHeader title="Latest Posts" href="/blog/" more="All posts" />
        <table className="news">
          <tbody>
            {posts.map((p) => (
              <tr key={p.slug}>
                <th scope="row">{p.date}</th>
                <td>
                  <Link href={`/blog/${p.year}/${p.slug}/`}>{p.title}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
