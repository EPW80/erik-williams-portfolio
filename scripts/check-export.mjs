import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { projects as roster, featuredProjects } from "../lib/projects.ts";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const resume = "Erik_Williams_Resume.pdf";

// Everything below is derived from lib/projects.ts, so roster edits need no change here.
const projects = roster.map(project => project.slug);
const demos = roster.filter(project => project.demo).map(project => project.slug);
const featured = featuredProjects.map(project => project.slug);
const bySlug = new Map(roster.map(project => [project.slug, project]));
const prominent = (project) => (project.deployments ?? []).filter(d => d.prominent).map(d => d.url);
// Action order mirrors the components: feature cards (app/page.tsx), index rows (app/project-index.tsx)
// and detail pages (app/projects/[slug]/page.tsx).
const featureActions = (project) => [project.demo].filter(Boolean);
const indexActions = (project) => [project.demo, ...prominent(project)].filter(Boolean);
const detailActions = (project) => [project.demo, project.website?.url, ...prominent(project)].filter(Boolean);

// Pinned structure: these fail on purpose when the shape of the site changes, so the change is a decision.
// The total project count is deliberately not pinned: adding or retiring a project needs no edit here.
assert.equal(featured.length, 3, "Featured count changed: if intended, update AGENTS.md, README.md and this pin");
assert.equal(demos.length, 6, "Demo count changed: if intended, add or remove app/demos/<slug>/ and update this pin");
assert.ok(featuredProjects.every(project => project.demo),
  "Every featured project needs a demo: feature cards in app/page.tsx only render a demo action");

for (const project of roster) {
  for (const slug of project.related ?? []) {
    assert.ok(bySlug.has(slug), `${project.slug}: related slug "${slug}" is not in lib/projects.ts`);
    assert.notEqual(slug, project.slug, `${project.slug}: a project cannot be related to itself`);
  }
}

const projectPath = (slug) => "/projects/" + slug + "/";
const anchors = (html) => html.match(/<a\b[^>]*>/g) || [];
const href = (tag) => tag.match(/\bhref="([^"]+)"/)?.[1];
const links = (html, cls) => anchors(html).filter(tag =>
  tag.match(/\bclass="([^"]+)"/)?.[1].split(/\s+/).includes(cls));
let actionCount = 0;
// Icons and the social card are static PNGs in app/ (regenerate with tools/brand-images.mjs).
const brandImages = [["icon.png", 32, 32], ["apple-icon.png", 180, 180], ["opengraph-image.png", 1200, 630]];
const brandTags = [
  ["favicon", /<link rel="icon" href="\/icon\.png\?[^"]*"[^>]*type="image\/png"/],
  ["apple touch icon", /<link rel="apple-touch-icon" href="\/apple-icon\.png\?/],
  ["og:image", /<meta property="og:image" content="https:\/\/erikwilliams\.dev\/opengraph-image\.png\?/],
  ["og:image:alt", /<meta property="og:image:alt" content="[^"]+"/],
  ["twitter card", /<meta name="twitter:card" content="summary_large_image"/],
];

function checkPage(file, expected, downloads = 1) {
  const html = read(file).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  assert.match(html, /<meta name="robots" content="noindex, nofollow"\/?>/, file + " noindex meta");
  for (const [tag, pattern] of brandTags) assert.match(html, pattern, file + " " + tag);
  const actions = links(html, "project-action-button");
  assert.deepEqual(actions.map(href), expected, file + " project actions");
  for (const tag of actions) {
    assert.match(tag, /target="_blank"/, file);
    assert.match(tag, /rel="[^"]*\bnoopener\b/, file);
  }
  actionCount += actions.length;
  const buttons = anchors(html).filter(tag => href(tag) === "/" + resume && /\bdownload\b/.test(tag));
  assert.equal(buttons.length, downloads, file + " download links");
  return html;
}

for (const [folder, expected] of [["projects", projects], ["demos", demos]]) {
  const routes = readdirSync(join(root, folder), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(join(root, folder, entry.name, "index.html")))
    .map(entry => entry.name);
  assert.deepEqual(routes.sort(), [...expected].sort(), folder + " route list");
}
const home = checkPage("index.html", [...featuredProjects.flatMap(featureActions), ...roster.flatMap(indexActions)], 2);
assert.deepEqual(links(home, "feature-card").map(href), featured.map(projectPath));
assert.deepEqual(links(home, "project-row").map(href), projects.map(projectPath));
for (const project of roster) {
  const { slug } = project;
  const page = checkPage("projects/" + slug + "/index.html", detailActions(project));
  const stack = page.match(/<section class="detail-stack"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(stack?.includes("Tech stack") && /<li>[^<]+<\/li>/.test(stack), slug + " tech stack");
  const related = page.match(/<ul class="related-list">([\s\S]*?)<\/ul>/)?.[1] ?? "";
  assert.deepEqual(anchors(related).map(href).sort(), (project.related ?? []).map(projectPath).sort(), slug + " related links");
  for (const [doc, size] of [[home, "thumb"], [page, "cover"]]) {
    const path = "art/snapshots/" + slug + "-" + size + ".webp";
    assert.ok(doc.includes("/" + path) && readFileSync(join(root, path)).length > 0, path);
  }
}
const artEntries = readdirSync(join(root, "art"), { withFileTypes: true })
  .map(entry => entry.name + (entry.isDirectory() ? "/" : ""));
assert.deepEqual(artEntries.sort(), ["hero.webp", "snapshots/"], "Unexpected files in out/art");
const snapshotFiles = projects.flatMap(slug => ["cover", "thumb"].map(size => slug + "-" + size + ".webp"));
assert.deepEqual(readdirSync(join(root, "art/snapshots")).sort(), snapshotFiles.sort(),
  "out/art/snapshots must hold exactly one cover and one thumb per roster slug; delete artwork for retired slugs");
for (const slug of demos) {
  const page = checkPage("demos/" + slug + "/index.html", []);
  assert.ok(anchors(page).some(tag => href(tag) === projectPath(slug)), slug + " return link");
}
const intro = "videos/sculpture-spin-wave-zoom-white.mp4";
assert.ok(home.includes('src="/' + intro + '"'), "Homepage intro");
const video = readFileSync(join(root, intro));
assert.equal(video.subarray(4, 8).toString(), "ftyp");
assert.ok(video.equals(readFileSync(new URL("../public/" + intro, import.meta.url))), "Exported intro differs from source");
const pdf = readFileSync(join(root, resume));
assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
assert.ok(pdf.equals(readFileSync(new URL("../public/" + resume, import.meta.url))), "Exported resume differs from public PDF");
assert.match(read("404.html"), /Page not found/);
for (const [file, width, height] of brandImages) {
  const png = readFileSync(join(root, file));
  assert.equal(png.subarray(1, 4).toString(), "PNG", file + " is a PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height], file + " dimensions");
}
console.log(`PASS | ${projects.length} projects | ${featured.length} featured | ${demos.length} demos | ${actionCount} project actions | noindex | related | icons and social card | resume | intro | artwork | 404`);
