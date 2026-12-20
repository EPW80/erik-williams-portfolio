"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { analyzeDxf, type DxfGeometry } from "../../../lib/demos/cutquote-geometry";
import { materials, priceQuote, type Material } from "../../../lib/demos/cutquote-pricing";
import { checkDxfFile, checkDxfText } from "../../../lib/demos/cutquote-upload";
import { ResetDemo } from "../reset-demo";

type Sample = { name: string; url: string; geometry: DxfGeometry };
type Drawing = { name: string; geometry: DxfGeometry };
type LocalFile = { state: "reading" } | { state: "error"; message: string } | { state: "ready"; drawing: Drawing };

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const maxQuantity = 10_000;

export function QuoteDemo({ drawings }: { drawings: Sample[] }) {
  const [sample, setSample] = useState(0);
  const [localFile, setLocalFile] = useState<LocalFile>();
  const [material, setMaterial] = useState<Material>("steel");
  const [quantity, setQuantity] = useState("1");
  const selection = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);

  const activeDrawing = localFile ? (localFile.state === "ready" ? localFile.drawing : undefined) : drawings[sample];
  const units = Number(quantity);
  const validQuantity = Number.isInteger(units) && units >= 1 && units <= maxQuantity;
  const quote = activeDrawing && validQuantity ? priceQuote(activeDrawing.geometry, material, units) : undefined;

  function chooseSample(event: ChangeEvent<HTMLSelectElement>) {
    if (event.target.value === "") return;
    selection.current++;
    setSample(Number(event.target.value));
    setLocalFile(undefined);
    if (fileInput.current) fileInput.current.value = "";
  }

  function reset() {
    selection.current++; // drops a file that is still being read
    setSample(0);
    setLocalFile(undefined);
    setMaterial("steel");
    setQuantity("1");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function openDxf(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    const current = ++selection.current;
    const fileError = checkDxfFile(file.name, file.size);
    if (fileError) {
      setLocalFile({ state: "error", message: fileError });
      return;
    }
    setLocalFile({ state: "reading" });
    try {
      const source = await file.text();
      const textError = checkDxfText(source);
      if (textError) throw new Error(textError);
      const geometry = analyzeDxf(source);
      if (current === selection.current) setLocalFile({ state: "ready", drawing: { name: file.name, geometry } });
    } catch (error) {
      if (current === selection.current) {
        const message = error instanceof Error ? error.message : "The file could not be read.";
        setLocalFile({ state: "error", message: `Could not open this DXF. ${message}` });
      }
    }
  }

  return (
    <>
    <div className="demo-reset-bar">
      <span className="demo-small">Sample drawings · Nothing is uploaded</span>
      <ResetDemo onReset={reset} />
    </div>
    <div className="demo-workspace">
      <section className="demo-panel" aria-labelledby="quote-inputs">
        <h2 id="quote-inputs">Job details</h2>
        <div className="demo-fields">
          <label htmlFor="quote-sample">Sample drawing</label>
          <select id="quote-sample" value={localFile ? "" : sample} onChange={chooseSample}>
            <option disabled value="">Choose a sample</option>
            {drawings.map(({ name }, index) => <option value={index} key={name}>{name}</option>)}
          </select>
          {!localFile && <a className="text-link demo-small" href={drawings[sample].url} download>Download sample DXF <span aria-hidden="true">↓</span></a>}
          <label htmlFor="quote-dxf">Or open your own DXF</label>
          <input ref={fileInput} id="quote-dxf" type="file" accept=".dxf" aria-describedby="quote-file-help" onChange={openDxf} />
          <p className="demo-small muted" id="quote-file-help">2D ASCII DXF in millimeters, up to 2 MB. Files stay in your browser.</p>
          {localFile?.state === "error" && <p className="demo-error" role="alert">{localFile.message}</p>}
          {localFile?.state === "reading" && <p className="demo-small" role="status">Reading drawing…</p>}
          <div className="demo-field-row">
            <div>
              <label htmlFor="quote-material">Material</label>
              <select id="quote-material" value={material} onChange={(event) => setMaterial(event.target.value as Material)}>
                {Object.entries(materials).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="quote-quantity">Quantity</label>
              <input id="quote-quantity" type="number" min="1" max={maxQuantity} step="1" inputMode="numeric"
                value={quantity} aria-invalid={!validQuantity} aria-describedby={validQuantity ? undefined : "quote-quantity-error"}
                onChange={(event) => setQuantity(event.target.value)} />
            </div>
          </div>
          {!validQuantity && <p className="demo-error" id="quote-quantity-error">Enter a whole number from 1 to 10,000.</p>}
        </div>
      </section>
      <section className="demo-panel demo-result" aria-labelledby="quote-result">
        <h2 id="quote-result">Estimated total</h2>
        <output className="demo-total" htmlFor="quote-sample quote-dxf quote-material quote-quantity">
          {quote ? currency.format(quote.total) : "—"}
        </output>
        <p className="demo-small muted">Illustrative pricing in USD</p>
        {activeDrawing && (
          <>
            <p className="demo-drawing">{activeDrawing.name}</p>
            <dl className="demo-metrics demo-geometry">
              <div><dt>Cut length</dt><dd>{number.format(activeDrawing.geometry.cutLengthMm)} mm</dd></div>
              <div><dt>Stock area</dt><dd>{number.format(activeDrawing.geometry.areaCm2)} cm²</dd></div>
              <div><dt>Estimated pierces</dt><dd>{activeDrawing.geometry.pierceCount}</dd></div>
            </dl>
          </>
        )}
        {quote && (
          <dl className="demo-breakdown">
            <div><dt>Material / part</dt><dd>{currency.format(quote.materialCost)}</dd></div>
            <div><dt>Cut time / part</dt><dd>{currency.format(quote.machineCost)}</dd></div>
            <div><dt>Piercing / part</dt><dd>{currency.format(quote.pierceCost)}</dd></div>
            <div><dt>Volume discount</dt><dd>{number.format(quote.discount * 100)}%</dd></div>
            <div><dt>Price per part <span className="muted">($2.50 minimum)</span></dt><dd>{currency.format(quote.unitPrice)}</dd></div>
            <div><dt>One-time setup</dt><dd>{currency.format(quote.setupFee)}</dd></div>
          </dl>
        )}
      </section>
    </div>
    </>
  );
}
