"use client";

import { useState } from "react";
import type { Paper } from "@/lib/bib";

const MAX_AUTHORS = 5;

const textLink = (l: Paper["links"][number]) => (
  <a key={l.label} className="cta" href={l.href} target="_blank" rel="noopener noreferrer">
    {l.label}
  </a>
);

export default function PaperItem({ paper }: { paper: Paper }) {
  const [allAuthors, setAllAuthors] = useState(false);
  const [open, setOpen] = useState<"bib" | "award" | null>(null);
  const toggle = (what: "bib" | "award") => setOpen(open === what ? null : what);

  const shown = allAuthors ? paper.authors : paper.authors.slice(0, MAX_AUTHORS);
  const hidden = paper.authors.length - shown.length;

  return (
    <li className="paper">
      {/* Where it appeared comes first: readers run down this column looking for venues. */}
      <div className="paper-tag">
        {paper.abbr && <span className="venue">{paper.abbr}</span>}
        {paper.date && <span>{paper.date}</span>}
        {paper.award && (
          <button type="button" className="award" onClick={() => toggle("award")} aria-expanded={open === "award"}>
            {paper.award.name}
          </button>
        )}
      </div>
      <div className="paper-body">
        <div className="paper-title">{paper.title}</div>
        <div className="paper-authors">
          {shown.map((a, i) => (
            <span key={a.name}>
              {i > 0 && (i === shown.length - 1 && hidden === 0 ? ", and " : ", ")}
              <span className={a.me ? "me" : undefined}>{a.name}</span>
              {a.equal && <sup>*</sup>}
            </span>
          ))}
          {hidden > 0 && (
            <>
              , and{" "}
              <button type="button" className="more-authors" onClick={() => setAllAuthors(true)}>
                {hidden} more author{hidden > 1 ? "s" : ""}
              </button>
            </>
          )}
        </div>
        <div className="paper-venue">{paper.venue}</div>
        <div className="paper-links">
          {/* The paper itself first (OpenReview, arXiv or DOI), then BibTeX, then the other links */}
          {paper.links.slice(0, 1).map(textLink)}
          <button type="button" className="cta cta-toggle" onClick={() => toggle("bib")} aria-expanded={open === "bib"}>
            BibTeX
          </button>
          {paper.links.slice(1).map(textLink)}
        </div>
        {open === "award" && paper.award && <div className="paper-panel award-panel">{paper.award.text}</div>}
        {open === "bib" && (
          <pre className="paper-panel bibtex">
            <code>{paper.bibtex}</code>
          </pre>
        )}
      </div>
    </li>
  );
}
