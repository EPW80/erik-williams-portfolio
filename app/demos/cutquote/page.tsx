import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { analyzeDxf } from "../../../lib/demos/cutquote-geometry";
import { QuoteDemo } from "./quote-demo";

export const metadata: Metadata = {
  title: "CutQuote demo",
  description: "Estimate a laser-cutting job from a sample or your own DXF.",
};

const samples = [
  { name: "Mounting bracket", file: "bracket.dxf" },
  { name: "Perforated plate", file: "perforated-plate.dxf" },
  { name: "Gasket", file: "gasket.dxf" },
];

export default async function CutQuotePage() {
  const drawings = await Promise.all(samples.map(async ({ name, file }) => {
    const directory = "demos/cutquote-samples";
    const drawing = await readFile(path.join(process.cwd(), "public", directory, file), "utf8");
    return { name, url: `/${directory}/${file}`, geometry: analyzeDxf(drawing) };
  }));

  return (
    <main id="main-content" className="shell demo demo-cutquote">
      <Link className="text-link mono" href="/projects/cutquote/"><span aria-hidden="true">←</span> CutQuote project</Link>
      <header className="demo-heading">
        <p className="eyebrow mono">Laser-cutting estimator</p>
        <h1>CutQuote</h1>
        <p>Choose a sample or open a DXF, then change the material and quantity to see how the estimate changes.</p>
      </header>
      <QuoteDemo drawings={drawings} />
    </main>
  );
}
