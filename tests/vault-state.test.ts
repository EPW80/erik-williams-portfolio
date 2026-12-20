import assert from "node:assert/strict";
import { test } from "node:test";
import { recordReview, reviewStatus, type ReviewEvent } from "../lib/demos/vault-state.ts";

const ids = ["OPS-014", "CX-028", "IT-006", "FIN-032"];
const pending = (history: readonly ReviewEvent[]) => ids.filter((id) => reviewStatus(history, id) === "Pending");

test("records start pending", () => {
  assert.deepEqual(pending([]), ids);
});

test("approve and reject decide a record", () => {
  assert.equal(reviewStatus(recordReview([], "OPS-014", "Approved"), "OPS-014"), "Approved");
  assert.equal(reviewStatus(recordReview([], "OPS-014", "Rejected"), "OPS-014"), "Rejected");
});

test("undoing a decision returns the record to pending, and it can be decided again", () => {
  let history = recordReview([], "CX-028", "Rejected");
  history = recordReview(history, "CX-028", "Reopened");
  assert.equal(reviewStatus(history, "CX-028"), "Pending");
  history = recordReview(history, "CX-028", "Approved");
  assert.equal(reviewStatus(history, "CX-028"), "Approved");
});

test("history is newest first and is never rewritten", () => {
  const first = recordReview([], "OPS-014", "Approved");
  const second = recordReview(first, "IT-006", "Rejected");
  assert.deepEqual(second, [{ id: "IT-006", action: "Rejected" }, { id: "OPS-014", action: "Approved" }]);
  assert.deepEqual(first, [{ id: "OPS-014", action: "Approved" }]);
});

test("decisions only affect their own record, and the pending count follows", () => {
  let history = recordReview([], "OPS-014", "Approved");
  history = recordReview(history, "FIN-032", "Rejected");
  assert.deepEqual(pending(history), ["CX-028", "IT-006"]);
  history = recordReview(history, "OPS-014", "Reopened");
  assert.deepEqual(pending(history), ["OPS-014", "CX-028", "IT-006"]);
});
