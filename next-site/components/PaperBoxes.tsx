"use client";

// Publications and preprints in two boxes, with an optional text filter (papers page).
import { useState } from "react";
import type { Paper } from "@/lib/bib";
import PaperItem from "./PaperItem";

function Box({ title, papers, heading }: { title: string; papers: Paper[]; heading: "h2" | "h3" }) {
  if (papers.length === 0) return null;
  const H = heading;
  return (
    <section className="paper-box card">
      <H>{title}</H>
      <ol className="papers">
        {papers.map((p) => (
          <PaperItem key={p.key} paper={p} />
        ))}
      </ol>
    </section>
  );
}

export default function PaperBoxes({ papers, filterable = false, heading = "h3" }: { papers: Paper[]; filterable?: boolean; heading?: "h2" | "h3" }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = (p: Paper) => !q || [p.title, p.venue, p.abbr ?? "", ...p.authors.map((a) => a.name)].join(" ").toLowerCase().includes(q);
  const visible = papers.filter(matches);

  return (
    <>
      {filterable && (
        <label className="paper-filter card">
          <input type="search" placeholder="Type to filter" aria-label="Filter papers" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}
      <Box title="Publications" heading={heading} papers={visible.filter((p) => !p.preprint)} />
      <Box title="Preprints" heading={heading} papers={visible.filter((p) => p.preprint)} />
      {filterable && visible.length === 0 && <p className="muted">No papers match “{query}”.</p>}
    </>
  );
}
