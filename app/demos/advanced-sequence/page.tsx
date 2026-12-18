import type { Metadata } from "next";
import Link from "next/link";
import { Storefront } from "./storefront";
import "./storefront.css";

export const metadata: Metadata = {
  title: "Advanced Sequence storefront demo",
  description: "Browse sample products, build a cart, and try a simulated checkout.",
};

export default function AdvancedSequenceDemo() {
  return (
    <main className="shell demo sequence" id="main-content">
      <Link className="text-link mono" href="/projects/advanced-sequence/">
        <span aria-hidden="true">←</span> Advanced Sequence project
      </Link>
      <header className="demo-heading">
        <p className="eyebrow mono">Storefront demo</p>
        <h1>Advanced Sequence</h1>
        <p>Explore a sample catalog and try checkout. All products are fictional. No payments or orders are sent.</p>
      </header>
      <Storefront />
    </main>
  );
}
