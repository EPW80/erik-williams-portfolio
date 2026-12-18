import type { Metadata } from "next";
import Link from "next/link";
import { BatchLookup } from "./batch-lookup";
import "./verify.css";

export const metadata: Metadata = {
  title: "Helix Verify demo",
  description: "Look up sample ink batches and inspect their fictional certificates of analysis.",
};

export default function HelixVerifyPage() {
  return (
    <main className="shell demo verify" id="main-content">
      <Link className="text-link mono" href="/projects/helix-verify/">
        <span aria-hidden="true">←</span> Helix Verify project
      </Link>
      <header className="demo-heading">
        <p className="eyebrow mono">Batch verification demo</p>
        <h1>Helix Verify</h1>
        <p>Enter a batch number or choose a sample to check its status and view the certificate of analysis.</p>
      </header>
      <BatchLookup />
      <p className="demo-source demo-small muted">
        This demo uses fictional printing inks and test results. It cannot authenticate real products.
      </p>
    </main>
  );
}
