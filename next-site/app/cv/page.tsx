import type { Metadata } from "next";

export const metadata: Metadata = { title: "CV" };

const CV = "/assets/pdf/Lixun_Zhang_CV.pdf";

export default function CvPage() {
  return (
    <>
      <header className="page-header">
        <h1>CV</h1>
      </header>
      <p>
        <a className="cta" href={CV} target="_blank">
          Download PDF
        </a>
      </p>
      <div className="cv-frame card">
        <object className="cv-pdf" data={CV} type="application/pdf">
          <p>
            Your browser can&apos;t show the PDF here. <a href={CV}>Open the CV</a> instead.
          </p>
        </object>
      </div>
    </>
  );
}
