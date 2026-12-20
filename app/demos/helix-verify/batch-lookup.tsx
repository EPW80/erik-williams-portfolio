"use client";

import { useRef, useState } from "react";
import { ResetDemo } from "../reset-demo";

const batches = [
  { id: "HV-2401", name: "Cobalt blue", color: "#345fd4", report: "DEMO-701", tested: "2026-03-12", expires: "2029-03-12", density: "1.08", solids: "32.4", viscosity: "88" },
  { id: "HV-2402", name: "Vermilion", color: "#d44b2d", report: "DEMO-702", tested: "2026-03-18", expires: "2029-03-18", density: "1.11", solids: "34.1", viscosity: "92" },
  { id: "HV-1903", name: "Pine green", color: "#16715e", report: "DEMO-419", tested: "2021-09-05", expires: "2024-09-05", density: "1.06", solids: "31.8", viscosity: "84" },
];

type Batch = typeof batches[number];
const formatDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const date = (iso: string) => formatDate.format(new Date(iso));

function Certificate({ batch, expired }: { batch: Batch; expired: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="button-primary" onClick={() => dialog.current?.showModal()}>
        View certificate <span aria-hidden="true">↗</span>
      </button>
      <dialog ref={dialog} aria-labelledby="coa-heading" onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="hv-sheet">
          <div className="hv-line">
            <strong className="mono">Helix Verify / Sample</strong>
            <button className="hv-close" aria-label="Close certificate" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <h2 id="coa-heading">Certificate of analysis</h2>
          <p className="hv-disclaimer">Fictional report · For demonstration only</p>
          <div className="hv-line hv-product">
            <strong><i style={{ background: batch.color }} />{batch.name} ink</strong>
            <span className="mono">{batch.id}</span>
          </div>
          <dl className="hv-data">
            <div><dt>Report ID</dt><dd>{batch.report}</dd></div>
            <div><dt>Tested</dt><dd>{date(batch.tested)}</dd></div>
            <div><dt>{expired ? "Expired" : "Valid through"}</dt><dd>{date(batch.expires)}</dd></div>
          </dl>
          <table aria-label="Sample test results">
            <thead><tr><th scope="col">Test</th><th scope="col">Range</th><th scope="col">Result</th></tr></thead>
            <tbody>
              <tr><th scope="row">Density <small>g/mL</small></th><td>1.00–1.15</td><td>{batch.density}</td></tr>
              <tr><th scope="row">Solids <small>%</small></th><td>30–35</td><td>{batch.solids}</td></tr>
              <tr><th scope="row">Viscosity <small>mPa·s</small></th><td>80–95</td><td>{batch.viscosity}</td></tr>
            </tbody>
          </table>
          <p className="hv-note">{expired
            ? "Expired certificate. These results are shown for historical reference only."
            : "All three sample results were within range on the test date."}</p>
          <button className="hv-back" onClick={() => dialog.current?.close()}>Back to batch</button>
        </div>
      </dialog>
    </>
  );
}

export function BatchLookup() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Batch | "empty" | "unknown" | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const record = useRef<HTMLElement>(null);
  const batch = typeof result === "object" ? result : null;
  const expired = batch && new Date().toISOString().slice(0, 10) > batch.expires;

  function verify(value: string) {
    const key = value.trim().toUpperCase().replace(/^HV[\s-]*(\d{4})$/, "HV-$1");
    const match = batches.find(({ id }) => id === key);
    setInput(match?.id ?? value);
    setResult(match ?? (key ? "unknown" : "empty"));
    if (match && window.matchMedia("(max-width: 780px)").matches) {
      field.current?.blur();
      requestAnimationFrame(() => record.current?.scrollIntoView({ block: "nearest" }));
    }
  }

  function clear() {
    setInput("");
    setResult(null);
    field.current?.focus();
  }

  return (
    <div className="hv-work">
      <section className="demo-panel">
        <div className="hv-line">
          <h2>Batch lookup</h2>
          <ResetDemo onReset={clear} />
        </div>
        <form onSubmit={(event) => { event.preventDefault(); verify(input); }}>
          <label htmlFor="hv-id">Batch number</label>
          <div className="hv-entry">
            <input ref={field} id="hv-id" placeholder="HV-2401" maxLength={32} autoComplete="off" spellCheck={false}
              value={input} onChange={(event) => { setInput(event.target.value); setResult(null); }}
              aria-invalid={typeof result === "string"} aria-describedby="hv-message" />
            <button type="submit" className="button-primary">Verify batch</button>
          </div>
          <p role="status" id="hv-message" className="demo-small">
            {result === "empty" ? "Enter a batch number or choose a sample below."
              : result === "unknown" ? "No matching sample batch. Check the number or try a sample below."
              : batch ? `${batch.id} · ${expired ? "Certificate expired" : "Sample batch verified"}` : ""}
          </p>
        </form>
        <h3 className="mono muted">Sample batches</h3>
        <div className="hv-samples">
          {batches.map((sample) => (
            <button key={sample.id} className="hv-line" aria-pressed={batch === sample} onClick={() => verify(sample.id)}>
              <span><i style={{ background: sample.color }} />{sample.name}</span>
              <span className="mono">{sample.id} ↗</span>
            </button>
          ))}
        </div>
      </section>
      <section className="hv-record" ref={record} aria-label="Verification result">
        {batch ? (
          <div className="hv-ticket">
            <div className="hv-line mono">
              <span className={expired ? "hv-expired" : "hv-verified"}>{expired ? "Expired" : "✓ Verified"}</span>
              <span>{batch.report}</span>
            </div>
            <div className="hv-swatch" style={{ backgroundColor: batch.color }} />
            <p className="mono">Printing ink · {batch.id}</p>
            <h2>{batch.name}</h2>
            <dl className="hv-data">
              <div><dt>Tested</dt><dd>{date(batch.tested)}</dd></div>
              <div><dt>{expired ? "Expired" : "Valid through"}</dt><dd>{date(batch.expires)}</dd></div>
            </dl>
            <Certificate batch={batch} expired={!!expired} />
          </div>
        ) : (
          <div className="hv-placeholder">
            <svg width="144" height="104" viewBox="0 0 144 104" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeWidth="2" d="M1 23V3h20m102 0h20v20M1 81v20h20m102 0h20V81" />
              {[2,5,1,3,2,5,2,4,1,2,4,1,3,4,2,4,2,1,5,1,3,2].map((width, i) =>
                <path key={i} strokeWidth={width} opacity=".6" d={`M${19 + i * 5} 24v56`} />)}
              <path strokeWidth="4" stroke="var(--canvas)" d="M8 52h128" />
              <path strokeWidth="2" d="M8 52h128" />
            </svg>
            <h2>{result === "unknown" ? "Batch not found" : "Ready to verify"}</h2>
            <p className="muted">A matching batch will show its test date, certificate status and analysis here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
