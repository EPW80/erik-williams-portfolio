"use client";

import { useState } from "react";

const records = [
  {
    id: "OPS-014", title: "Dispatch schedule", team: "Operations",
    original: "Orders placed before 2 pm ship the same day.",
    proposal: "Orders placed before 4 pm ship the same day.",
    source: "Warehouse memo", evidence: "The carrier added a late pickup. The packing team now accepts same-day orders until 4 pm.",
  },
  {
    id: "CX-028", title: "Returns policy", team: "Customer support",
    original: "Customers can return unopened items within 30 days.",
    proposal: "Customers can return all items within 60 days.",
    source: "Support ticket", evidence: "One customer received a 60-day exception. The standard return window and condition requirements still apply.",
  },
  {
    id: "IT-006", title: "Guest access", team: "Security",
    original: "Guest links expire after seven days.",
    proposal: "Guest links expire after 24 hours.",
    source: "Access review", evidence: "The security team approved a one-day expiration for every new guest link.",
  },
  {
    id: "FIN-032", title: "Purchase approvals", team: "Finance",
    original: "A manager must approve purchases over $500.",
    proposal: "A manager must approve purchases over $5,000.",
    source: "Budget notes", evidence: "The quarterly equipment budget increased to $5,000. The approval threshold for individual purchases did not change.",
  },
];

type Event = { id: string; action: "Approved" | "Rejected" | "Reopened" };

export function Vault() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(records[0].id);
  const [history, setHistory] = useState<Event[]>([]);

  const status = (id: string) => {
    const last = history.find((entry) => entry.id === id);
    return !last || last.action === "Reopened" ? "Pending" : last.action;
  };
  const pending = records.filter((record) => status(record.id) === "Pending");
  const results = records.filter((record) =>
    Object.values(record).join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );
  const active = results.find((record) => record.id === selected) ?? results[0];
  const decision = active && status(active.id);
  const approved = decision === "Approved";
  const reviewing = decision === "Pending";

  function review(action: Event["action"]) {
    setSelected(active.id);
    setHistory([{ id: active.id, action }, ...history]);
  }

  function open(id: string) {
    setQuery("");
    setSelected(id);
  }

  return (
    <>
      <div className="vault-bar">
        <span className="demo-small">Sample data · Changes stay in this tab</span>
        <button onClick={() => { open(records[0].id); setHistory([]); }}>
          <span aria-hidden="true">↺</span> Reset demo
        </button>
      </div>
      <div className="vault-workspace">
        <section className="vault-library" aria-label="Document archive">
          <div className="vault-row">
            <h2>Archive</h2>
            <span className="mono" role="status">{pending.length} pending</span>
          </div>
          <div className="vault-search">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="8" cy="8" r="6" /><path d="m13 13 5 5" />
            </svg>
            <input type="search" placeholder="Search records" aria-label="Search records"
              value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          {results.length > 0 && (
            <select className="vault-picker" aria-label="Choose record" value={active.id}
              onChange={(event) => setSelected(event.target.value)}>
              {results.map(({ id, title }) => <option key={id} value={id}>{title} · {status(id)}</option>)}
            </select>
          )}
          <div className="vault-files">
            {results.map(({ id, title }) => (
              <button key={id} aria-pressed={active.id === id} onClick={() => setSelected(id)}>
                <span className="vault-row mono"><span>{id}</span><span data-state={status(id)}>{status(id)}</span></span>
                {title}
              </button>
            ))}
          </div>
        </section>
        {active ? (
          <section className="vault-review" aria-label="Record review">
            <div className="vault-row mono">
              <span>{active.id} / {active.team}</span>
              <span data-state={decision}>{decision}</span>
            </div>
            <h2>{active.title}</h2>
            <div className="vault-source">
              <h3 className="mono">{active.source}</h3>
              <p>{active.evidence}</p>
            </div>
            <dl>
              <div>
                <dt className="mono">{approved ? "Previous version" : "Current version"}</dt>
                <dd>{active.original}</dd>
              </div>
              <div data-state={decision}>
                <dt className="mono">{reviewing ? "Proposed edit" : approved ? "Current version" : "Rejected edit"}</dt>
                <dd>{active.proposal}</dd>
              </div>
            </dl>
            <p role="status" className="demo-small">
              {reviewing ? "Does the source support this edit?" : approved
                ? "Approved. The new version is now in the archive."
                : "Rejected. The original version stays in the archive."}
            </p>
            <div className="vault-actions">
              {reviewing ? (
                <>
                  <button className="button-primary" onClick={() => review("Approved")}>Approve</button>
                  <button className="button-secondary" onClick={() => review("Rejected")}>Reject</button>
                </>
              ) : (
                <>
                  {pending.length > 0 && <button className="button-primary" onClick={() => open(pending[0].id)}>Next pending</button>}
                  <button className="button-secondary" onClick={() => review("Reopened")}>Undo decision</button>
                </>
              )}
            </div>
          </section>
        ) : (
          <section className="vault-review" aria-label="Search results">
            <h2 role="status">No matching records</h2>
            <button className="button-secondary" onClick={() => setQuery("")}>Clear search</button>
          </section>
        )}
      </div>
      <section className="vault-log" aria-label="Activity log">
        <h2>Activity log</h2>
        {history.length === 0 && <p className="muted demo-small">Your review decisions will appear here.</p>}
        <ol>
          {history.map(({ id, action }, index) => (
            <li key={history.length - index}>
              <span className="mono">#{history.length - index}</span>
              <span>{records.find((record) => record.id === id)?.title}</span>
              <span className="mono" data-state={action}>{action}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
