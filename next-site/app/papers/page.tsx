import type { Metadata } from "next";
import PaperBoxes from "@/components/PaperBoxes";
import { getPapers } from "@/lib/bib";

export const metadata: Metadata = { title: "Papers" };

export default function PapersPage() {
  return (
    <>
      <header className="page-header">
        <h1>Papers</h1>
      </header>
      <p className="muted">
        Full list on <a href="https://scholar.google.com/citations?user=lcFgmFEAAAAJ">Google Scholar</a>. An asterisk (*) marks equal contribution.
      </p>
      <PaperBoxes papers={getPapers()} filterable heading="h2" />
    </>
  );
}
