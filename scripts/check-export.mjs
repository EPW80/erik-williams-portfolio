import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const resume = "Erik_Williams_Resume.pdf";
const demos = ["cutquote", "cogni-vault", "partflow", "contentforge", "advanced-sequence", "helix-verify"];
const live = {
  "pep-intel": "https://pep-intel.dev40.workers.dev/",
  "molten-pour": "https://moltenpour.fly.dev/",
};
const projects = [...demos, ...Object.keys(live)];
const projectPath = (slug) => "/projects/" + slug + "/";
const actionPath = (slug) => live[slug] ?? "/demos/" + slug + "/";
const anchors = (html) => html.match(/<a\b[^>]*>/g) || [];
const href = (tag) => tag.match(/\bhref="([^"]+)"/)?.[1];
const links = (html, cls) => anchors(html).filter(tag =>
  tag.match(/\bclass="([^"]+)"/)?.[1].split(/\s+/).includes(cls));

function checkPage(file, expected, downloads = 1) {
  const html = read(file).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const actions = links(html, "project-action-button");
  assert.deepEqual(actions.map(href), expected, file + " project actions");
  for (const tag of actions) {
    assert.match(tag, /target="_blank"/, file);
    assert.match(tag, /rel="[^"]*\bnoopener\b/, file);
  }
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
const featured = projects.slice(0, 3);
const home = checkPage("index.html", [...featured, ...projects].map(actionPath), 2);
assert.deepEqual(links(home, "feature-card").map(href), featured.map(projectPath));
assert.deepEqual(links(home, "project-row").map(href), projects.map(projectPath));
for (const slug of projects) {
  const expected = [actionPath(slug)];
  if (slug === "contentforge") expected.push("https://contentforge-henna.vercel.app/");
  const page = checkPage("projects/" + slug + "/index.html", expected);
  const stack = page.match(/<section class="detail-stack"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(stack?.includes("Tech stack") && /<li>[^<]+<\/li>/.test(stack), slug + " tech stack");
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
console.log("PASS | 8 projects | 3 featured | 6 demos | 20 project actions | resume | intro | artwork | 404");
