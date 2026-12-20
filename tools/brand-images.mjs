// Regenerates the site icons and social preview card in app/:
//   node tools/brand-images.mjs
// They are committed as static PNGs (not generated routes) so the static export
// serves them with a .png extension and an image/png Content-Type.
// Colors match --canvas, --ink, --dim and --accent in app/globals.css and the header's .monogram.
// next/og cannot read the site's woff2 fonts and its built-in font has no bold weight, so the
// monogram is drawn as shapes (bold, like the header's weight-800 .monogram) and the card text
// uses next/og's built-in sans-serif.
import { writeFile } from "node:fs/promises";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js"; // next has no exports map, so Node needs the file path

const brand = { canvas: "#141813", ink: "#eff0e7", dim: "#b4b9ac", accent: "#d3f481", onAccent: "#1b2413" };

// "EW" on a 100-unit square: letters 40 units tall, 11-unit strokes.
const monogram = (size) => h("svg", { width: size, height: size, viewBox: "0 0 100 100" },
  h("rect", { width: 100, height: 100, fill: brand.accent }),
  h("path", { fill: brand.onAccent, d: "M16 30h26v10H27v5h13v10H27v5h15v10H16z" }),
  h("clipPath", { id: "letters" }, h("rect", { x: 0, y: 30, width: 100, height: 40 })),
  h("polyline", {
    points: "47,24 55.5,69 65.5,38 75.5,69 84,24", fill: "none", stroke: brand.onAccent,
    strokeWidth: 10, strokeLinejoin: "miter", strokeMiterlimit: 10, clipPath: "url(#letters)",
  }),
);

const card = h("div", {
  style: {
    width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
    padding: 80, background: brand.canvas, color: brand.ink,
  },
},
  monogram(96),
  h("div", { style: { display: "flex", flexDirection: "column" } },
    h("div", { style: { display: "flex", fontSize: 104, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1 } },
      "Erik Williams", h("span", { style: { color: brand.accent } }, ".")),
    h("div", { style: { marginTop: 28, fontSize: 40, color: brand.dim } }, "Full-Stack & Backend Software Engineer")),
  h("div", { style: { display: "flex", alignItems: "center", fontSize: 28, color: brand.dim } },
    h("div", { style: { width: 14, height: 14, marginRight: 16, borderRadius: 7, background: brand.accent } }),
    "Websites · Commerce · Software tools"),
);

const images = [
  ["icon.png", monogram(32), 32, 32],
  ["apple-icon.png", monogram(180), 180, 180],
  ["opengraph-image.png", card, 1200, 630],
];

for (const [file, element, width, height] of images) {
  const png = Buffer.from(await new ImageResponse(element, { width, height }).arrayBuffer());
  await writeFile(new URL(`../app/${file}`, import.meta.url), png);
  console.log(`app/${file} ${width}×${height} ${png.length} bytes`);
}
