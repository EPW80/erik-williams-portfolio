import assert from "node:assert/strict";
import { test } from "node:test";
import snapshot from "../lib/demos/partflow-snapshot.json" with { type: "json" };

const { suppliers } = snapshot;
const rates = (record: object) => Object.entries(record).filter(([key]) => key.endsWith("_rate"));

test("supplier IDs are unique", () => {
  assert.equal(new Set(suppliers.map((supplier) => supplier.supplier_id)).size, suppliers.length);
});

// Suppliers carry 6 to 8 months today; the chart needs at least six to read as a trend.
test("every supplier has at least six months, unique and in ascending order", () => {
  for (const { supplier_id, monthly } of suppliers) {
    assert.ok(monthly.length >= 6, `${supplier_id} has ${monthly.length} months`);
    const months = monthly.map((entry) => entry.month);
    assert.ok(months.every((month, index) => index === 0 || month > months[index - 1]), `${supplier_id} month order`);
  }
});

test("every rate is between 0 and 1", () => {
  for (const supplier of suppliers) {
    for (const record of [supplier, ...supplier.monthly]) {
      for (const [key, value] of rates(record)) {
        assert.ok(typeof value === "number" && value >= 0 && value <= 1, `${supplier.supplier_id} ${key} = ${value}`);
      }
    }
  }
});

// The demo renders a missing defect rate as "—"; nulls anywhere else would break the chart and table.
test("null appears only in monthly defect_ppm", () => {
  for (const supplier of suppliers) {
    const { monthly, ...summary } = supplier;
    for (const [key, value] of Object.entries(summary)) assert.notEqual(value, null, `${supplier.supplier_id} ${key}`);
    for (const entry of monthly) {
      for (const [key, value] of Object.entries(entry)) {
        if (key !== "defect_ppm") assert.notEqual(value, null, `${supplier.supplier_id} ${entry.month} ${key}`);
      }
    }
  }
});
