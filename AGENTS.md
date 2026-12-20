# Portfolio maintenance

Read `README.md` and `docs/HANDOFF.md` before editing. The production site is https://erikwilliams.dev/.

- Keep the static export compatible with Next.js App Router. Project content lives in `lib/projects.ts`. The first three entries are featured.
- Keep demo data fictional. Use the shared action and resume components for links.
- For changes to content or layout, check the relevant routes on a narrow screen and at desktop width.
- Run `npm run lint`, `npm test`, `npm run build` and `node scripts/check-export.mjs` after installing dependencies in this package. The export check reads the roster from `lib/projects.ts`; if the featured or demo count changes by request, update its pinned block.
- When interacting with Cloudflare, use the cf CLI unless the project has a Wrangler configuration file.
- GitHub main deploys to production. This package contains no Git history or deployment credentials.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
