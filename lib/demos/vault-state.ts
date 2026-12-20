// Review state for the Cogni-Vault demo. History is the only stored state; statuses are derived from it.
export type ReviewAction = "Approved" | "Rejected" | "Reopened";
export type ReviewEvent = { id: string; action: ReviewAction };
export type ReviewStatus = "Pending" | "Approved" | "Rejected";

// History is newest first, which is also the order the activity log shows.
export function recordReview(history: readonly ReviewEvent[], id: string, action: ReviewAction): ReviewEvent[] {
  return [{ id, action }, ...history];
}

// A record with no decision, or whose latest decision was undone, is pending again.
export function reviewStatus(history: readonly ReviewEvent[], id: string): ReviewStatus {
  const latest = history.find((event) => event.id === id);
  return !latest || latest.action === "Reopened" ? "Pending" : latest.action;
}
