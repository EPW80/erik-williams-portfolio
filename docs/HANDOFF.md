# Portfolio developer handoff

Prepared December 18, 2026 for Erik P. Williams. Start with [setup and build instructions](../README.md).

## Baseline

- [Production](https://erikwilliams.dev/) runs on the `erik-williams-portfolio` Worker. GitHub Workers Builds publishes `main`.
- The last verified production change was [d9ff814](https://github.com/ErikWilliams-dev40/erik-williams-portfolio/commit/d9ff814ce38117721de9b3f55486033632727aa3), the updated resume. The local source used for this archive is `96ed7250282a41cb6cb711ec3fcf89a2ac6c11e8`. Some changes were published with the GitHub web editor and have different commit IDs locally. Compare files against a fresh checkout before integrating changes. Avoid pushing the old local history over the remote branch.
- The handoff adds documentation, VS Code tasks, an export check and an optional resume generator. These tools are local to this package. The application source and public assets are unchanged.
- The production repository is private. The ZIP includes the public resume and its editable source, including contact information. It excludes the chat, Git history, dependencies, build output and credentials.

## Working in a Git checkout

```sh
git clone https://github.com/ErikWilliams-dev40/erik-williams-portfolio.git
cd erik-williams-portfolio
git switch -c portfolio-update
npm ci
```

Use an authorized GitHub account. For a change based on this ZIP, review the file differences before copying edits. Bring over `scripts/check-export.mjs` if you want to use it in the checkout. Check `git status` and review the staged diff before publishing.

## Source map

| Change | Where to work |
| --- | --- |
| Content, order and tags | `lib/projects.ts` is the source for the roster, category, summary, nonempty stack, lifecycle, reporting, credit, links and related slugs. Related slugs must name current roster entries; the detail page silently drops any that don't. The first three entries are featured. |
| Homepage and filters | `app/page.tsx` and `app/project-index.tsx`. The index count is computed from the visible records. Categories currently contain 2 web, 3 commerce and 3 tools projects. |
| Cards and outbound links | `app/project-tilt-link.tsx`, `app/project-action-link.tsx` and `app/globals.css`. Keep the card and action as separate links. Project actions open with `target="_blank"` and `rel="noopener"`. |
| Details | `app/projects/[slug]/page.tsx` generates static routes. The stack sits between the summary and concept illustration. The technology labels describe the underlying project. |
| Homepage intro | `app/portfolio-intro.tsx` plays `public/videos/sculpture-spin-wave-zoom-white.mp4` once per tab on a direct homepage visit. Reduced motion and section links bypass autoplay. The hero artwork includes a manual playback button. |
| Images | `public/art/hero.webp` and `public/art/snapshots/{slug}-{cover,thumb}.webp`. Set `snapshotAlt`. Ship artwork only for current roster slugs: the export check fails on any other file in `out/art/`. When you remove a project, delete its two snapshots too. The older layout references in `docs/reference/` predate the current roster and never ship. |
| Icons and link previews | `app/icon.png` (32 px), `app/apple-icon.png` (180 px) and `app/opengraph-image.png` (1200×630, alt text in `opengraph-image.alt.txt`) are static files that Next.js links from every page. Regenerate them with `node tools/brand-images.mjs` after changing the brand colors or tagline. `metadataBase` in `app/layout.tsx` makes the preview URL absolute; update it if the domain changes. |
| Lightbox | `app/project-illustration.tsx` handles open, close and focus. `app/zoomable-illustration.tsx` handles zoom, pan, hint and reset: pinch and double-tap on touch; wheel, trackpad pinch, double-click and drag with a mouse; `+`/`-` to zoom, arrow keys to pan and `0` to reset. Escape stays with the dialog and closes it. |
| Navigation and contact | `app/layout.tsx` renders the site shell, fonts and metadata. `app/page.tsx` also contains contact links. `app/resume-link.tsx` supplies the shared download. |
| Demos | `app/demos/<slug>/` contains the six demo interfaces. Shared styles are in `app/demos/demos.css`. Geometry, pricing and KPI data are in `lib/demos/`. Every demo a visitor can change uses `app/demos/reset-demo.tsx` for its "Reset demo" button, usually in a `.demo-reset-bar` with a sample-data note. PartFlow has no reset: it only switches between views of fixed data, so there is nothing to undo. |
| Hosting | `next.config.ts` enables static export and trailing slashes. `cloudflare.config.ts` configures the Worker, trailing slash handling and the 404 page. |

## Project and demo acceptance checks

| Project | Expected behavior |
| --- | --- |
| [CutQuote](https://erikwilliams.dev/projects/cutquote/) · featured | [Quote demo](https://erikwilliams.dev/demos/cutquote/). Change a sample drawing, material and quantity. Inspect the quote. Local ASCII DXF parsing runs in the browser. Samples are in `public/demos/cutquote-samples/`. Reset demo returns to the first sample, steel and a quantity of 1. |
| [Cogni-Vault](https://erikwilliams.dev/projects/cogni-vault/) · featured | [Review demo](https://erikwilliams.dev/demos/cogni-vault/). Search sample records, approve or reject an edit and inspect the log. Reset demo clears the log and reopens the first record. |
| [PartFlow](https://erikwilliams.dev/projects/partflow/) · featured | [Dashboard](https://erikwilliams.dev/demos/partflow/). Switch supplier and metric. The synthetic input is `lib/demos/partflow-snapshot.json`. |
| [ContentForge](https://erikwilliams.dev/projects/contentforge/) | [Publishing demo](https://erikwilliams.dev/demos/contentforge/). Publish in one sample publication, switch to the second, then use Reset demo to restore both stories. The additional [live site](https://contentforge-henna.vercel.app/) is on the detail page only. |
| [Advanced Sequence Website](https://erikwilliams.dev/projects/advanced-sequence/) | [Storefront demo](https://erikwilliams.dev/demos/advanced-sequence/). Browse sample products and try simulated checkout. No payment or order should be sent. Reset demo empties the cart and clears the search and category. |
| [Helix Verify](https://erikwilliams.dev/projects/helix-verify/) | [Lookup demo](https://erikwilliams.dev/demos/helix-verify/). Check fictional ink batches HV-2401 and HV-1903, view their certificates, then try an unknown ID. Reset demo clears the lookup. |
| [Pep Intel](https://erikwilliams.dev/projects/pep-intel/) | [Live site](https://pep-intel.dev40.workers.dev/). Confirm the editorial site opens. |
| [Molten Pour](https://erikwilliams.dev/projects/molten-pour/) | [Live site](https://moltenpour.fly.dev/). Confirm the WebGL experience loads. No purchase is required for the link check. |

Use `demo` for an internal demo, `deployments` with `prominent: true` for Live site buttons on both index and detail, and `website` for an extra detail-only link. The featured grid currently renders demo actions only. When changing slugs, rename the two snapshots and check demo return links and incoming PDF links. The export check reads routes and links from `lib/projects.ts`, so it needs no edit. Keep preview APIs and gated staging links out of public buttons.

## Resume updates

Both download buttons use [the same public PDF](https://erikwilliams.dev/Erik_Williams_Resume.pdf). Keep the filename and capitalization. The one-page ATS version includes Spanish and retains Smoke Show Labs as plain text. The seven link targets cover email, GitHub, LinkedIn, the portfolio, Cogni-Vault, Helix Verify and Advanced Sequence.

To edit the resume from source, use the optional Windows script `tools/build_resume.py` with Python 3, ReportLab and the local Arial fonts. Run `python tools/build_resume.py` from this folder. It writes an ignored `resume-preview.pdf`. Review text, page count, hyperlinks and layout before copying the approved file to `public/Erik_Williams_Resume.pdf`. This is separate from the Next.js build. Replace the public file directly if a new approved PDF is supplied.

## Release and rollback

1. Run the [local checks](../README.md) and the manual tests in [QA](QA.md). Verify the production target before merging or pushing to `main`.
2. Watch the GitHub check **Workers Builds: erik-williams-portfolio** for the new commit. The app exports to `out/`. No runtime database or application API keys are needed. Keep deployment credentials outside this folder.
3. On the live domain, confirm the changed pages against the intended commit and repeat the affected interactions. For PDF changes compare the bytes of both downloads to the approved file.
4. If a release fails, inspect the failed build logs and check what is live. For a bad production release revert the offending commit on top of current main, review the revert, and publish through the same pipeline. Confirm the new build and recheck the failed scenario. Preserve shared history.

When interacting with Cloudflare, use the cf CLI unless the project has a Wrangler configuration file. This snapshot includes `cloudflare.config.ts` and no Wrangler config. The previous handoff recorded a separate account migration blocked by account access. Its completion is unverified. The active production workflow above needs no migration for routine releases.

## Open decisions

- Search visibility is intentionally configured as `noindex, nofollow` in `app/layout.tsx` in this snapshot. Confirm the owner's preference before changing it. These directives do not restrict visitor access.
- The demo pages illustrate the projects with sample data. No private company backends or separate product repositories are included.
- The public portfolio data is edited in source. No Notion sync or external database runs during builds.
