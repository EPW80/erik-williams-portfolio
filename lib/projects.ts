export const disciplines = ["Web & editorial", "Commerce", "Tools & infrastructure"] as const;

export type Discipline = (typeof disciplines)[number];
type Phase = "Live" | "Active development" | "Pre-release" | "Blocked";

type Project = {
  slug: string;
  name: string;
  discipline: Discipline;
  phase: Phase;
  paused?: boolean;
  credit?: string;
  repository?: string;
  demo?: string;
  deployments?: readonly { url: string; label: string; prominent?: boolean }[];
  website?: {
    url: string;
    label: "Visit live site" | "View storefront preview";
  };
  summary: string;
  snapshotAlt: string;
  story: string;
  focus: string;
  related?: readonly string[];
};

export const projects: readonly Project[] = [
  {
    slug: "cutquote", name: "CutQuote", discipline: "Commerce", phase: "Pre-release",
    repository: "https://github.com/EPW80/cutquote",
    demo: "/demos/cutquote/",
    summary: "A fabrication quoting portal that turns a DXF part drawing into an itemized estimate.",
    snapshotAlt: "A machined bracket beside its CAD outline and an itemized quote.",
    story: "CutQuote pairs a Next.js customer portal with an Express API. The pricing engine uses part geometry, materials, and quantity to calculate a quote. The portal also extracts job specs from text so customers can review and reuse them in the quote form.",
    focus: "Walk through the sample drawings to show how geometry and quantity affect pricing, then follow a quote through order acceptance.",
  },
  {
    slug: "partflow", name: "PartFlow", discipline: "Tools & infrastructure", phase: "Active development",
    repository: "https://github.com/EPW80/partflow",
    demo: "/demos/partflow/",
    summary: "A supply-chain data platform with tested pipelines and a supplier lead-time forecast.",
    snapshotAlt: "Supplier and shipment records feed a warehouse dashboard with a lead-time chart.",
    story: "PartFlow uses synthetic operations data to demonstrate the path from ingestion to reporting. Airflow orchestrates the pipeline, dbt defines and tests metrics in PostgreSQL, and a model forecasts supplier lead times.",
    focus: "Surface the existing KPI models in dashboards and a self-service interface while keeping metric definitions in the warehouse.",
  },
  {
    slug: "contentforge", name: "ContentForge", discipline: "Web & editorial", phase: "Pre-release",
    repository: "https://github.com/EPW80/contentforge",
    demo: "/demos/contentforge/",
    website: { url: "https://contentforge-henna.vercel.app/", label: "Visit live site" },
    summary: "A multi-tenant publishing platform with a shared CMS and a separate reader site for each publication.",
    snapshotAlt: "An editorial dashboard beside two publication layouts with distinct cover art.",
    story: "ContentForge uses Payload CMS, Next.js, and PostgreSQL. Editors manage posts and media within their own publication, while public pages refresh when relevant content changes. Integration tests exercise access boundaries between tenants.",
    focus: "Try the publishing flow in the demo. Edit and publish a story in one publication, then switch to the other to see that its edition stays the same.",
  },
  {
    slug: "molten-pour", name: "Molten Pour", discipline: "Commerce", phase: "Live",
    repository: "https://github.com/EPW80/moltenpour",
    deployments: [{ url: "https://moltenpour.fly.dev/", label: "Live site", prominent: true }],
    summary: "An interactive WebGL experience that turns a simulated molten-metal pour into a collectible sigil and printable certificate.",
    snapshotAlt: "Molten metal forms a gold splatter beside a laptop and a certificate embossed with the same sigil.",
    story: "The WebGL simulation captures motion from each pour. TypeScript and Go share a test corpus for the sigil calculation, and the backend records each result in a SQLite ledger on Fly.io.",
    focus: "Verify that the browser preview, issued certificate, and collection entry show the same sigil for a sample pour.",
  },
  {
    slug: "advanced-sequence", name: "Advanced Sequence Website", discipline: "Commerce", phase: "Active development",
    website: { url: "https://advancedsequence.com/", label: "Visit live site" },
    summary: "WordPress and WooCommerce storefront development with an emphasis on reliable releases.",
    snapshotAlt: "A desktop storefront and mobile checkout beside a release checklist.",
    story: "Advanced Sequence pairs work on the storefront experience with a staging process for evaluating theme changes. Product pages, mobile navigation, and checkout are checked together against the same release candidate.",
    focus: "Reconcile live theme changes with source control and verify the reviewed release on staging, including a rollback.",
    related: ["affiliate-storefront-generator"],
  },
  {
    slug: "cogni-vault", name: "Cogni-Vault", discipline: "Tools & infrastructure", phase: "Pre-release",
    deployments: [{ url: "https://data-bank-staging.dev40.workers.dev/", label: "Staging API", prominent: true }],
    summary: "A shared data and operations backend for House of Helix.",
    snapshotAlt: "A shared document archive with records passing through an approval gate.",
    story: "Also called Data Bank, Cogni-Vault gives authorized assistants a shared place to work with documents and operational records. Its approval flows keep sensitive actions under human control.",
    focus: "Strengthen pull request checks and test data consistency when edits or related writes happen at the same time.",
  },
  {
    slug: "pep-intel", name: "Pep Intel", discipline: "Web & editorial", phase: "Pre-release",
    deployments: [{ url: "https://pep-intel.dev40.workers.dev/", label: "Live site" }],
    summary: "An editorial reference site with search, news filters, and a dedicated calculator page.",
    snapshotAlt: "An editorial reference page with search, filter tabs, and a calculator shortcut.",
    story: "Pep Intel provides the editorial interface and houses PepCalculator on a dedicated page. A planned publishing integration will bring structured source data into the site from Compound Reference.",
    focus: "Measure mobile homepage performance and compare the first integrated publishing build against its source dataset.",
    related: ["compound-reference", "pep-calculator"],
  },
  {
    slug: "sugar-menu", name: "Sugar Menu", discipline: "Web & editorial", phase: "Pre-release",
    deployments: [
      { url: "https://sugarmenu-preview.dev40.workers.dev/", label: "Site preview" },
      { url: "https://sugarmenu-staging.dev40.workers.dev/", label: "Staging site", prominent: true },
    ],
    summary: "A Sanity-backed site with editorial previews and a confirmation-based newsletter.",
    snapshotAlt: "A lifestyle magazine beside a browser preview and a confirmation envelope.",
    story: "Sugar Menu uses Sanity for published content and a Worker for the site preview. Recent work covers the homepage introduction, concurrent editor saves, and cache behavior.",
    focus: "Check that previews stay fresh after concurrent edits and confirm newsletter eligibility before the first broadcast.",
  },
  {
    slug: "helix-verify", name: "Helix Verify", discipline: "Tools & infrastructure", phase: "Pre-release", paused: true, credit: "Originally created by Erik Williams",
    summary: "A WordPress plugin for looking up product batches and their certificates of analysis.",
    snapshotAlt: "A product batch label is linked to a certificate with a verification check.",
    story: "Helix Verify connects a public batch identifier to the corresponding verification record and certificate of analysis. The design includes a plan for retaining and expiring scan records.",
    focus: "When work resumes, confirm the scan retention rules and verify the public lookup and expiry behavior with synthetic records.",
  },
  {
    slug: "sugar-daddy", name: "Sugar Daddy", discipline: "Web & editorial", phase: "Live",
    deployments: [{ url: "https://sugar-daddy.dev40.workers.dev/", label: "Live site", prominent: true }],
    summary: "A men’s wellness publication with a newsletter and topical guides on training, sleep, mental health, and grooming.",
    snapshotAlt: "Sugar Daddy brand artwork with cream lettering on a textured burgundy background.",
    story: "The site organizes its editorial content by topic and gives readers a newsletter signup with email confirmation. The public site runs on Cloudflare Workers.",
    focus: "Verify newsletter signup and confirmation across desktop and mobile layouts.",
  },
];
export const featuredProjects = projects.slice(0, 3);

export const getProject = (slug: string) => projects.find((project) => project.slug === slug);
export const projectHref = (slug: string) => `/projects/${slug}/`;
export const projectSnapshotSrc = (slug: string, size: "cover" | "thumb" = "cover") => `/art/snapshots/${slug}-${size}.webp`;
