import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell detail missing" id="main-content">
      <h1>Page not found</h1>
      <Link className="text-link mono" href="/#projects"><span aria-hidden="true">←</span> Project index</Link>
    </main>
  );
}
