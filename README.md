# Erik Williams portfolio

[Production](https://erikwilliams.dev/) · [GitHub](https://github.com/ErikWilliams-dev40/erik-williams-portfolio) · [Developer guide](docs/HANDOFF.md)

A static Next.js portfolio with eight project pages and six interactive demos. The first three projects in `lib/projects.ts` appear in Selected Work. The demos use sample data and run in the browser.

## Start in VS Code

Extract the archive and open the folder containing `package.json`. Use Node.js 24 and npm 11. The project pins Node 24.22.0 and npm 11.8.0. No API keys, database or Cloudflare login are needed for local work.

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000/). If that port is busy, use `npm run dev -- --port 3001`. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

## Verify before release

Stop the dev server with Ctrl+C. Run the commands below in order, or use **Terminal → Run Build Task** in VS Code after installing dependencies.

```sh
npm run lint
npm test
npm run build
node scripts/check-export.mjs
```

`npm test` runs the demo logic tests in `tests/` with Node's built-in test runner. The build type-checks the code, tests included, and generates `out/`. The last command checks the exported routes, tech stacks, links, artwork and resume against `lib/projects.ts`. Both checks use Node's standard library and make no network requests.

## Continue development

This archive is a source snapshot without Git history. For a change that will ship, clone the private repository with an authorized account and compare the current `main` with this snapshot. Copy only the changes you intend to publish. A push to `main` triggers the production Cloudflare build.

See [the handoff](docs/HANDOFF.md) for the project map, release checklist, rollback steps and open decisions. [Verification notes](docs/QA.md) describe the checks on this package.
