import type { Metadata } from "next";
import Link from "next/link";
import { Vault } from "./vault";
import "./vault.css";

export const metadata: Metadata = {
  title: "Cogni-Vault demo",
  description: "Search a sample document archive and review changes proposed by an assistant.",
};

export default function CogniVaultPage() {
  return (
    <main className="shell demo vault" id="main-content">
      <Link className="text-link mono" href="/projects/cogni-vault/">
        <span aria-hidden="true">←</span> Cogni-Vault project
      </Link>
      <header className="demo-heading">
        <p className="eyebrow mono">Document review</p>
        <h1>Cogni-Vault</h1>
        <p>Search the archive, compare an assistant’s proposed edit with the original, then decide what gets saved.</p>
      </header>
      <Vault />
    </main>
  );
}
