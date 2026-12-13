import type { DxfGeometry } from "./cutquote-geometry";

export const materials = {
  steel: { label: "Mild steel · 3 mm", costPerCm2: 0.012, cutRateMmS: 35 },
  stainless: { label: "Stainless 304 · 3 mm", costPerCm2: 0.028, cutRateMmS: 25 },
  aluminum: { label: "Aluminum 6061 · 6 mm", costPerCm2: 0.022, cutRateMmS: 45 },
  titanium: { label: "Titanium Grade 5 · 3 mm", costPerCm2: 0.11, cutRateMmS: 12 },
};

export type Material = keyof typeof materials;

// CutQuote's seeded rates and volume discounts, in USD.
export function priceQuote(geometry: DxfGeometry, material: Material, quantity: number) {
  const rates = materials[material];
  const materialCost = geometry.areaCm2 * rates.costPerCm2;
  const machineCost = geometry.cutLengthMm / rates.cutRateMmS * (120 / 3600);
  const pierceCost = geometry.pierceCount * 0.35;
  const setupFee = 25;
  const discount = quantity >= 100 ? 0.2 : quantity >= 50 ? 0.15 : quantity >= 10 ? 0.08 : 0;
  const unitPrice = Math.max((materialCost + machineCost + pierceCost) * (1 - discount), 2.5);
  return { materialCost, machineCost, pierceCost, setupFee, discount, unitPrice, total: unitPrice * quantity + setupFee };
}
