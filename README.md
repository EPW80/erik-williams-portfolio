# Erik Williams portfolio

A static Next.js portfolio with 18 projects from Erik Williams’s Notion portfolio and public GitHub repositories. The Notion entries reflect the December 2, 2026 snapshot. Inca Trail is outside the portfolio scope.

## Run locally

Node.js 24 and npm 11 were used for verification. The minimum Node.js version declared in `package.json` is 20.9.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. If the port is occupied, run `npm run dev -- --port 3001` and open `http://localhost:3001`.

## Check and build

```sh
npm run lint
npm run build
```

The build includes TypeScript checks and writes the static site to `out/`. No environment variables or credentials are required. The source package includes the lockfile, project data, and artwork.

## Developer handoff

Pushes to `main` trigger a production build for the [Cloudflare portfolio](https://erik-williams-portfolio.dev40.workers.dev/).

- [Maintenance and deployment guide](docs/HANDOFF.md)
- [Desktop homepage reference](docs/reference/home-desktop.jpg)
- [Mobile homepage reference](docs/reference/home-mobile.jpg)
- [Project detail reference](docs/reference/project-detail.jpg)
