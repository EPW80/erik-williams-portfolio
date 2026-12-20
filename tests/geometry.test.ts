import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { analyzeDxf } from "../lib/demos/cutquote-geometry.ts";
import { checkDxfFile, checkDxfText, maxDxfBytes } from "../lib/demos/cutquote-upload.ts";

const sample = (file: string) => readFileSync(new URL(`../public/demos/cutquote-samples/${file}`, import.meta.url), "utf8");

// Builds a minimal ASCII DXF: each entity is a list of [group code, value] pairs.
function dxf(entities: [number, string | number][][], units?: number) {
  const pairs: [number, string | number][] = [];
  if (units !== undefined) pairs.push([0, "SECTION"], [2, "HEADER"], [9, "$INSUNITS"], [70, units], [0, "ENDSEC"]);
  pairs.push([0, "SECTION"], [2, "ENTITIES"]);
  for (const entity of entities) pairs.push(...entity);
  pairs.push([0, "ENDSEC"], [0, "EOF"]);
  return pairs.map(([code, value]) => `${code}\n${value}`).join("\n") + "\n";
}
const line = (x1: number, y1: number, x2: number, y2: number): [number, string | number][] =>
  [[0, "LINE"], [8, "0"], [10, x1], [20, y1], [11, x2], [21, y2]];

test("the three sample drawings produce stable geometry", () => {
  const expected = {
    "bracket.dxf": { cutLengthMm: 362.83, areaCm2: 50, pierceCount: 6 },
    "perforated-plate.dxf": { cutLengthMm: 546.19, areaCm2: 64, pierceCount: 13 },
    "gasket.dxf": { cutLengthMm: 256.52, areaCm2: 32, pierceCount: 3 },
  };
  for (const [file, values] of Object.entries(expected)) {
    const geometry = analyzeDxf(sample(file));
    assert.ok(Math.abs(geometry.cutLengthMm - values.cutLengthMm) < 0.01, `${file} cut length ${geometry.cutLengthMm}`);
    assert.equal(geometry.areaCm2, values.areaCm2, `${file} area`);
    assert.equal(geometry.pierceCount, values.pierceCount, `${file} pierces`);
  }
});

test("a single line measures its length and stock rectangle", () => {
  const geometry = analyzeDxf(dxf([line(0, 0, 30, 40)], 4));
  assert.equal(geometry.cutLengthMm, 50);
  assert.equal(geometry.areaCm2, 12);
  assert.equal(geometry.pierceCount, 1);
});

test("unitless and millimeter drawings are accepted", () => {
  assert.doesNotThrow(() => analyzeDxf(dxf([line(0, 0, 10, 10)])));
  assert.doesNotThrow(() => analyzeDxf(dxf([line(0, 0, 10, 10)], 0)));
});

test("rejects drawings without entities", () => {
  assert.throws(() => analyzeDxf(dxf([])), /no drawing geometry/);
});

test("rejects units other than millimeters", () => {
  assert.throws(() => analyzeDxf(dxf([line(0, 0, 10, 10)], 1)), /millimeters/);
});

test("rejects block references", () => {
  const insert: [number, string | number][] = [[0, "INSERT"], [8, "0"], [2, "PART"], [10, 0], [20, 0]];
  assert.throws(() => analyzeDxf(dxf([line(0, 0, 10, 10), insert])), /Explode blocks/);
});

test("rejects drawings with no supported cutting paths", () => {
  const point: [number, string | number][] = [[0, "POINT"], [8, "0"], [10, 5], [20, 5]];
  assert.throws(() => analyzeDxf(dxf([point])), /no supported 2D cutting paths/);
});

test("rejects drawings beyond the size limits", () => {
  assert.throws(() => analyzeDxf(dxf([line(0, 0, 100_001, 10)])), /size limits/);
});

test("upload file check accepts .dxf files from 1 byte to 2 MB", () => {
  assert.equal(checkDxfFile("part.dxf", 1), undefined);
  assert.equal(checkDxfFile("PART.DXF", maxDxfBytes), undefined);
  assert.match(checkDxfFile("part.dxf", 0) ?? "", /between 1 byte and 2 MB/);
  assert.match(checkDxfFile("part.dxf", maxDxfBytes + 1) ?? "", /between 1 byte and 2 MB/);
  assert.match(checkDxfFile("part.dwg", 100) ?? "", /between 1 byte and 2 MB/);
  assert.match(checkDxfFile("part.dxf.zip", 100) ?? "", /between 1 byte and 2 MB/);
});

test("upload text check rejects binary and malformed DXF", () => {
  assert.equal(checkDxfText(sample("gasket.dxf")), undefined);
  assert.equal(checkDxfText(dxf([line(0, 0, 1, 1)]).replaceAll("\n", "\r\n")), undefined);
  assert.match(checkDxfText("AutoCAD Binary DXF\r\n\u001a\0" + dxf([])) ?? "", /ASCII DXF/);
  assert.match(checkDxfText(dxf([]).replace("SECTION", "SECT")) ?? "", /ASCII DXF/);
  assert.match(checkDxfText(dxf([]).replace("EOF", "")) ?? "", /ASCII DXF/);
});
