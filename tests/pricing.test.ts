import assert from "node:assert/strict";
import { test } from "node:test";
import { materials, priceQuote, type Material } from "../lib/demos/cutquote-pricing.ts";

// Large enough that the $2.50 floor never applies, even at the deepest discount.
const part = { cutLengthMm: 1000, areaCm2: 100, pierceCount: 4 };
const steelBase = 100 * 0.012 + 1000 / 35 * (120 / 3600) + 4 * 0.35;

test("volume discount tiers start at 10, 50 and 100 parts", () => {
  const tiers: [number, number][] = [[1, 0], [9, 0], [10, 0.08], [49, 0.08], [50, 0.15], [99, 0.15], [100, 0.2], [5000, 0.2]];
  for (const [quantity, discount] of tiers) {
    const quote = priceQuote(part, "steel", quantity);
    assert.equal(quote.discount, discount, `discount at ${quantity}`);
    assert.ok(Math.abs(quote.unitPrice - steelBase * (1 - discount)) < 1e-9, `unit price at ${quantity}`);
  }
});

test("unit price never drops below $2.50", () => {
  const tiny = { cutLengthMm: 1, areaCm2: 0.01, pierceCount: 0 };
  assert.equal(priceQuote(tiny, "steel", 1).unitPrice, 2.5);
  assert.equal(priceQuote(tiny, "titanium", 100).unitPrice, 2.5);
});

test("total is unit price × quantity plus a one-time $25 setup fee", () => {
  for (const quantity of [1, 10, 250]) {
    const quote = priceQuote(part, "aluminum", quantity);
    assert.equal(quote.setupFee, 25);
    assert.ok(Math.abs(quote.total - (quote.unitPrice * quantity + 25)) < 1e-9, `total at ${quantity}`);
  }
});

test("every material produces a finite price, and costlier stock costs more", () => {
  const prices = (Object.keys(materials) as Material[]).map((material) => priceQuote(part, material, 1).unitPrice);
  assert.ok(prices.every(Number.isFinite));
  assert.ok(priceQuote(part, "titanium", 1).unitPrice > priceQuote(part, "steel", 1).unitPrice);
});
