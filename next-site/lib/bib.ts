// Reads ../_bibliography/papers.bib (shared with the Jekyll site) into plain objects.
import { readFileSync } from "node:fs";
import path from "node:path";

export type Author = { name: string; equal: boolean; me: boolean };

export type Paper = {
  key: string;
  type: string;
  title: string;
  authors: Author[];
  venue: string;
  date: string;
  abbr?: string;
  preprint: boolean;
  selected: boolean;
  links: { label: string; href: string }[];
  award?: { name: string; text: string };
  annotation?: string;
  bibtex: string;
};

// Fields used by the site itself; left out of the BibTeX readers can copy.
const INTERNAL_FIELDS = new Set([
  "abbr",
  "abstract",
  "annotation",
  "arxiv",
  "award",
  "award_name",
  "bibtex_show",
  "code",
  "google_scholar_id",
  "html",
  "openreview",
  "pdf",
  "selected",
  "status",
]);

type RawEntry = { type: string; key: string; fields: Record<string, string> };

function readBalanced(src: string, start: number): [string, number] {
  // src[start] is "{"; returns the inner text and the index after the closing brace.
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}" && --depth === 0) return [src.slice(start + 1, i), i + 1];
  }
  throw new Error("Unbalanced braces in papers.bib");
}

function parseBib(src: string): RawEntry[] {
  const entries: RawEntry[] = [];
  const head = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
  let m: RegExpExecArray | null;
  while ((m = head.exec(src))) {
    const [body, end] = readBalanced(src, src.indexOf("{", m.index));
    const fields: Record<string, string> = {};
    let rest = body.slice(body.indexOf(",") + 1);
    const field = /^\s*,?\s*(\w+)\s*=\s*/;
    let f: RegExpExecArray | null;
    while ((f = field.exec(rest))) {
      rest = rest.slice(f[0].length);
      let value: string;
      if (rest[0] === "{") {
        const [inner, after] = readBalanced(rest, 0);
        value = inner;
        rest = rest.slice(after);
      } else {
        const bare = /^("[^"]*"|[^,\s]+)/.exec(rest)!;
        value = bare[1].replace(/^"|"$/g, "");
        rest = rest.slice(bare[0].length);
      }
      fields[f[1].toLowerCase()] = value.trim();
    }
    entries.push({ type: m[1].toLowerCase(), key: m[2], fields });
    head.lastIndex = end;
  }
  return entries;
}

export function cleanTex(s: string): string {
  return s.replace(/\\&/g, "&").replace(/--/g, "–").replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
}

function parseAuthors(s: string): Author[] {
  return s.split(/\s+and\s+/).map((a) => {
    const [last, first = ""] = a.split(",").map((x) => x.trim());
    const equal = last.endsWith("*");
    const lastName = last.replace(/\*$/, "");
    const me = lastName === "Zhang" && /^(Lixun|Alex|L\.|A\.)/.test(first);
    return { name: cleanTex(`${first} ${lastName}`), equal, me };
  });
}

function toBibtex(e: RawEntry): string {
  const lines = Object.entries(e.fields)
    .filter(([k]) => !INTERNAL_FIELDS.has(k))
    .map(([k, v]) => `  ${k.padEnd(9)} = {${v}}`);
  return `@${e.type}{${e.key},\n${lines.join(",\n")}\n}`;
}

function toPaper(e: RawEntry): Paper {
  const f = e.fields;
  const links: Paper["links"] = [];
  // A published paper links to its OpenReview page; the arXiv link is for papers that have none.
  if (f.openreview) links.push({ label: "OpenReview", href: `https://openreview.net/forum?id=${f.openreview}` });
  else if (f.arxiv) links.push({ label: "arXiv", href: `https://arxiv.org/abs/${f.arxiv}` });
  if (f.doi) links.push({ label: "DOI", href: `https://doi.org/${f.doi}` });
  if (f.html) links.push({ label: "HTML", href: f.html });
  if (f.pdf) links.push({ label: "PDF", href: f.pdf });
  if (f.code) links.push({ label: "Code", href: f.code });

  const venue = cleanTex(f.booktitle ? `In ${f.booktitle}` : (f.journal ?? ""));
  return {
    key: e.key,
    type: e.type,
    title: cleanTex(f.title ?? ""),
    authors: parseAuthors(f.author ?? ""),
    venue,
    date: [f.month, f.year].filter(Boolean).join(" "),
    abbr: f.abbr,
    preprint: f.status === "preprint",
    selected: f.selected === "true",
    links,
    award: f.award_name ? { name: f.award_name, text: cleanTex(f.award ?? "").replace(/\*\*/g, "") } : undefined,
    annotation: f.annotation,
    bibtex: toBibtex(e),
  };
}

export function getPapers(): Paper[] {
  const file = path.join(process.cwd(), "..", "_bibliography", "papers.bib");
  return parseBib(readFileSync(file, "utf8")).map(toPaper);
}
