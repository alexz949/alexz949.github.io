import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import Nav from "@/components/Nav";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Lixun (Alex) Zhang", template: "%s | Lixun (Alex) Zhang" },
  description: "Lixun (Alex) Zhang's personal website: machine learning, numerical linear algebra, and model compression.",
  icons: { icon: "/assets/img/favicon.png", apple: "/assets/img/apple-touch-icon.png" },
};

// Set the colour theme before first paint: saved choice, else the system setting.
const themeScript = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="scroll-edge" aria-hidden="true" />
        <Nav />
        <main className="container">{children}</main>
        <footer className="footer">© 2026 Lixun (Alex) Zhang</footer>
      </body>
    </html>
  );
}
