import type { Metadata } from "next";
import Link from "next/link";
import { PublishingDemo } from "./publishing-demo";
import "./publishing.css";

export const metadata: Metadata = {
  title: "ContentForge demo",
  description: "Try editing and publishing a story across two sample publications.",
};

export default function ContentForgePage() {
  return (
    <main id="main-content" className="shell demo">
      <Link className="text-link mono" href="/projects/contentforge/"><span aria-hidden="true">←</span> ContentForge project</Link>
      <header className="demo-heading">
        <p className="eyebrow mono">Publishing studio</p>
        <h1 className="publishing-title">Content<wbr />Forge</h1>
        <p>Edit a story, publish it to the reader edition, then switch publications to see each edition’s own content.</p>
      </header>
      <PublishingDemo />
    </main>
  );
}
