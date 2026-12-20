# Verification guide

Run `npm ci`, `npm run lint`, `npm test`, `npm run build` and `node scripts/check-export.mjs` from the extracted project root. See [the release guide](HANDOFF.md) for expected demo behavior.

## Automated coverage

The export check reads built HTML and assets on disk. It compares the expected project order and featured list, generated demo routes, project and demo links, tech stack sections, thumbnail and cover references, action targets and new-tab attributes, resume bytes and custom 404 markup. It does not contact third-party sites, simulate gestures or check PDF annotations.

The export check reads the roster from `lib/projects.ts`, so adding, removing or reordering projects needs no edit to it. It also fails if a `related` slug is missing from the roster, if a page lacks the `noindex, nofollow` robots tag or the icon and link-preview tags, if the three brand PNGs are missing or the wrong size, or if `out/art/` holds artwork for anything other than current roster slugs. A short pinned block fails on purpose when the featured count (3) or demo count (6) changes, or when a featured project has no demo; update the pin only when the change is intended.

`npm test` runs `tests/*.test.ts` with Node's built-in test runner and no extra dependencies:

| File | Covers |
| --- | --- |
| `pricing.test.ts` | CutQuote volume discounts at 10, 50 and 100 parts, the $2.50 unit floor, the $25 setup fee and the total formula. |
| `geometry.test.ts` | Stable results for the three sample DXFs. Rejection of empty drawings, non-millimeter units, block references, unsupported paths and oversize drawings. Upload checks for file name, size, binary content and missing `SECTION`/`EOF`. |
| `partflow-data.test.ts` | Unique supplier IDs, at least six ascending months per supplier, rates between 0 and 1, and nulls only in monthly `defect_ppm`. |
| `vault-state.test.ts` | Cogni-Vault review status: pending by default, approve, reject, undo, newest-first history and pending count. |

The tests import the same modules as the demos (`lib/demos/`), so a logic change that breaks a demo fails here. They do not render components; check interactions by hand using the table below.

## Package test record · December 18, 2026

Tested a clean extraction on Windows with Node 24.22.3 and npm 11.19.1 using the lockfile and a local npm cache. Installation, ESLint, Next.js build, TypeScript and the export check passed. A loopback static server returned the homepage, eight detail pages, six demos and the exact PDF. A missing URL returned 404. The optional generator reproduced the approved resume text and all seven link destinations. The VS Code task definitions were validated and their commands run from a shell.

npm reported a deprecation warning for ESLint 9.39.5. Evaluate an upgrade alongside the Next.js lint configuration in a separate change. The package preserves the existing dependency versions.

## Manual checks for production changes

| Area | Pass criteria |
| --- | --- |
| Navigation | Eight index cards, three featured cards. Each opens its detail route. Each project page returns to the index. All filters show the correct count. |
| Layout | Inspect 320 px, 390 px and desktop. The tech stack labels wrap without clipping. No page scrolls sideways. The ContentForge heading fits. Check the resume controls and the contact links. |
| Interaction | Test keyboard focus, hover and reduced motion. All 20 demo or live-site buttons should open separate tabs and leave the source page intact. Check destinations against the handoff table. |
| Illustrations | Open a full-size image. On a touch device test pinch, double-tap and the "Pinch or double-tap" hint. With a mouse or trackpad test wheel and pinch zoom around the cursor, double-click, drag to pan, `+`/`-`, arrow keys, `0` and the "Scroll, double-click" hint. Then test Reset Zoom, close button, outside tap, Escape and focus restoration. |
| Demos | Follow the six sample workflows in the developer guide. No production input or credentials are needed. In each demo except PartFlow, change something, press Reset demo and confirm the starting state returns. |
| Resume | Test both homepage downloads and the header from a detail route. Open the PDF, check layout, then inspect all seven embedded destinations. Verify the email address without sending a message. |
| Hosting | Refresh a project deep link and check the slash redirect. A missing route should return HTTP 404 with the custom page and a working return link. |

## Previous live checks

The eight-project release was checked at 320 and 390 px in a browser, including the project actions and stack labels. Both download buttons delivered the same corrected PDF. Its six web links opened the intended destinations. LinkedIn was checked while signed in, and the mail link was checked for the recipient only. Rerun affected checks after new releases.
