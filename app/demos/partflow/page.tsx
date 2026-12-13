import type { Metadata } from "next";
import Link from "next/link";
import snapshot from "../../../lib/demos/partflow-snapshot.json";
import { SupplierDemo } from "./supplier-demo";

export const metadata: Metadata = {
  title: "PartFlow demo",
  description: "Explore supplier performance with PartFlow's synthetic supply-chain data.",
};

export default function PartFlowPage() {
  return (
    <main id="main-content" className="shell demo">
      <Link className="text-link mono" href="/projects/partflow/"><span aria-hidden="true">←</span> PartFlow project</Link>
      <header className="demo-heading">
        <p className="eyebrow mono">Supplier performance dashboard</p>
        <h1>PartFlow</h1>
        <p>Compare supplier scorecards and see how delivery, order fulfillment, and quality changed month by month.</p>
      </header>
      <SupplierDemo suppliers={snapshot.suppliers} />
      <p className="demo-source demo-small muted">
        Synthetic purchase orders from January to June 2025, with receipts and inspections in subsequent months.
        The figures come from PartFlow’s{" "}
        <a className="text-link" href="https://github.com/EPW80/partflow/tree/1821b53597b1c7d54208ab9130efb082c6ca586f/transform/models/marts">supplier KPI models</a>.
      </p>
    </main>
  );
}
