# Developer handoff

## Project baseline

The portfolio is a local draft built with the Next.js App Router, React, TypeScript, and plain CSS. It has a homepage, 15 individual project pages, and a custom 404 page. The homepage includes selected work, a project index with category filters, and an About section. The site can run on a static host. Project descriptions, status, credit, and focus are maintained as a manually curated snapshot from Notion.

## Source map

| File | Responsibility |
| --- | --- |
| `app/page.tsx` | Homepage, featured projects, and About copy |
| `app/project-index.tsx` | Client-side category filter and matching project count |
| `app/projects/[slug]/page.tsx` | Static project routes, metadata, credit, related links, and snapshot date |
| `app/layout.tsx` | Shared navigation, footer, fonts, and robots metadata |
| `app/globals.css` | Design tokens, layout, typography, and responsive styles |
| `lib/projects.ts` | Project data, category names, featured entries, and URL generation |
| `public/art/` | Generated hero artwork and the featured-project image strip |
| `next.config.ts` | Static export with trailing-slash routes |
| `cloudflare.config.ts` | Production Worker name, public URL, and static routing behavior |

## Update projects

1. Edit the record in `lib/projects.ts`. Every project has a unique `slug`, one `discipline`, a `phase`, a short `summary`, a longer `story`, and a current `focus`.
2. Use `paused` for a paused Notion reporting status. The `phase` field represents the separate lifecycle value. Keep explicit collaborator and original-creator credit in `credit` where the project record supplies it.
3. Use project slugs in `related`. If a slug changes, update `related`, `featuredProjects`, and any incoming links that use the old URL. Preserve established slugs when possible.
4. Update the displayed snapshot date in `app/projects/[slug]/page.tsx` and the source date in the README when refreshing the dataset. Rebuild to regenerate the affected pages.

The active roster contains six Web & editorial projects, four Commerce projects, and five Tools & infrastructure projects. The homepage and detail pages share this one dataset. The category filter stays in component state and resets to All on a fresh page load.

## Design reference

| Element | Implementation |
| --- | --- |
| Typography | Manrope Variable for headings and body. IBM Plex Mono for navigation labels, categories, and metadata. Both fonts are self-hosted through Fontsource. |
| Surfaces | Canvas `#141813`, panels `#1b2019`, dividers `#343c30`. |
| Text and accent | Primary text `#eff0e7`, secondary text `#b4b9ac`, accent `#d3f481`. |
| Layout | Content width capped at 1320 px, with fluid gutters. At 720 px and below, the hero and featured cards stack. At 460 px and below, project rows drop the separate category column. |
| Interaction | Category buttons expose selection with `aria-pressed` and announce the count. Links and buttons have visible keyboard focus. Reduced-motion preferences disable smooth scrolling and transitions. |

The image strip `public/art/projects.webp` contains equal-width panels for Helix Verify, House of Helix, and Mobius Godmode, in that order. The feature data selects the crop with `left`, `center`, or `right`. The artwork is decorative. Review it in the page layout if you swap panels or assets.

The accompanying screenshots are rendered from the app. See the [desktop homepage](reference/home-desktop.jpg), [mobile homepage](reference/home-mobile.jpg), and [project detail](reference/project-detail.jpg).

## Build and serve

Start with the [README](../README.md). After `npm run build`, serve `out/` with any HTTP static file server. For example, with Python 3 available, run this from the project directory and open `http://localhost:8080`.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory out
```

For deployment, publish the entire `out/` directory at the domain root. Serve each directory’s `index.html` at its trailing-slash route, keep `_next/` and `art/` intact, and configure the host to serve `404.html` with HTTP status 404 for a missing route. Project links disable prefetch to avoid missing segment requests on the tested static server. Test direct loads and link navigation on the chosen host.

The draft sets `noindex` and `nofollow` in `app/layout.tsx`. Use host authentication for private review. Revisit indexing and check project names, copy, and collaborator credit before publishing.

## Cloudflare Workers Builds

Use the `erik-williams-portfolio` Worker and the production branch `main`. The build runs from the repository root. Builds installs dependencies from `package-lock.json` using the Node.js and npm versions specified in `.node-version` and `package.json`.

| Setting | Value |
| --- | --- |
| Build command | `npm run lint && npm run build` |
| Deploy command | `npx --yes cf@1.0.0-rc.7 deploy ./out` |
| Preview builds | Disabled |

Workers Builds uses its own build token for the deployment. The site has no build-time secrets. Check the Worker's build history for the pushed commit and confirm the deployment on the [live portfolio](https://erik-williams-portfolio.dev40.workers.dev/).

## Verification checklist

- Run `npm ci`, `npm run lint`, and `npm run build` from a clean checkout.
- Confirm the index shows 15 projects on All and excludes Inca Trail. Test every category with the keyboard and verify the selected state and matching count.
- Open every project URL directly from the static build. Check that page titles match the index and the lifecycle appears on each route.
- Follow the related link from PepCalculator to Pep Intel and return to the index. Check original creator credit on Helix Verify and House of Helix.
- Check the homepage and project detail at phone, tablet, and desktop widths. Confirm artwork loads, focus is visible, and the pages stay within the viewport.
- Request an unknown URL on the target host and confirm the custom 404 and its link back to the index.
