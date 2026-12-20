# Verification guide

Run `npm ci`, `npm run lint`, `npm run build` and `node scripts/check-export.mjs` from the extracted project root. See [the release guide](HANDOFF.md) for expected demo behavior.

## Automated coverage

The export check reads built HTML and assets on disk. It compares the expected project order and featured list, generated demo routes, project and demo links, tech stack sections, thumbnail and cover references, action targets and new-tab attributes, resume bytes and custom 404 markup. It does not contact third-party sites, simulate gestures or check PDF annotations.

The export check reads the roster from `lib/projects.ts`, so adding, removing or reordering projects needs no edit to it. It also fails if a `related` slug is missing from the roster, if a page lacks the `noindex, nofollow` robots tag, or if `out/art/` holds artwork for anything other than current roster slugs. A short pinned block fails on purpose when the featured count (3) or demo count (6) changes, or when a featured project has no demo; update the pin only when the change is intended.

## Package test record · December 18, 2026

Tested a clean extraction on Windows with Node 24.22.3 and npm 11.19.1 using the lockfile and a local npm cache. Installation, ESLint, Next.js build, TypeScript and the export check passed. A loopback static server returned the homepage, eight detail pages, six demos and the exact PDF. A missing URL returned 404. The optional generator reproduced the approved resume text and all seven link destinations. The VS Code task definitions were validated and their commands run from a shell.

npm reported a deprecation warning for ESLint 9.39.5. Evaluate an upgrade alongside the Next.js lint configuration in a separate change. The package preserves the existing dependency versions.

## Manual checks for production changes

| Area | Pass criteria |
| --- | --- |
| Navigation | Eight index cards, three featured cards. Each opens its detail route. Each project page returns to the index. All filters show the correct count. |
| Layout | Inspect 320 px, 390 px and desktop. The tech stack labels wrap without clipping. No page scrolls sideways. The ContentForge heading fits. Check the resume controls and the contact links. |
| Interaction | Test keyboard focus, hover and reduced motion. All 20 demo or live-site buttons should open separate tabs and leave the source page intact. Check destinations against the handoff table. |
| Illustrations | Open a full-size image. Test pinch, double-tap, Reset Zoom, close button, outside tap, Escape and focus restoration. Check gestures on a touch device. |
| Demos | Follow the six sample workflows in the developer guide. No production input or credentials are needed. |
| Resume | Test both homepage downloads and the header from a detail route. Open the PDF, check layout, then inspect all seven embedded destinations. Verify the email address without sending a message. |
| Hosting | Refresh a project deep link and check the slash redirect. A missing route should return HTTP 404 with the custom page and a working return link. |

## Previous live checks

The eight-project release was checked at 320 and 390 px in a browser, including the project actions and stack labels. Both download buttons delivered the same corrected PDF. Its six web links opened the intended destinations. LinkedIn was checked while signed in, and the mail link was checked for the recipient only. Rerun affected checks after new releases.
