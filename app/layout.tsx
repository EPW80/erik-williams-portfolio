import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ResumeLink } from "./resume-link";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Erik Williams — Portfolio", template: "%s — Erik Williams" },
  description: "Explore Erik Williams’s work across websites, commerce, and software tools.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header shell">
          <Link className="wordmark" href="/" aria-label="Erik Williams home">
            <span className="monogram" aria-hidden="true">EW</span>
            <span>Erik Williams</span>
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link href="/#selected">Selected work</Link>
            <Link href="/#projects">Project index</Link>
            <Link href="/#about">About</Link>
          </nav>
          <ResumeLink className="button-secondary header-resume" />
        </header>
        {children}
        <footer className="site-footer shell">
          <Link className="wordmark" href="/" aria-label="Erik Williams home">
            <span className="monogram" aria-hidden="true">EW</span>
            <span>Erik Williams</span>
          </Link>
          <Link className="footer-link mono" href="/#projects">Project index <span aria-hidden="true">↗</span></Link>
        </footer>
      </body>
    </html>
  );
}
