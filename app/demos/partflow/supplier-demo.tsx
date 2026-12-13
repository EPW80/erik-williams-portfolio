"use client";

import { useState } from "react";
import type snapshot from "../../../lib/demos/partflow-snapshot.json";

type Supplier = typeof snapshot.suppliers[number];
type MonthlyMetric = "otd_rate" | "fill_rate" | "avg_lead_time_days" | "defect_ppm";

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const monthOnly = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

const metrics = {
  otd_rate: { label: "On-time delivery", unit: "rate", format: percent },
  fill_rate: { label: "Order fill rate", unit: "rate", format: percent },
  avg_lead_time_days: { label: "Average lead time", unit: "days", format: decimal },
  defect_ppm: { label: "Defects per million", unit: "ppm", format: whole },
};

function formatMetric(metric: MonthlyMetric, value: number | null) {
  if (value === null) return "—";
  const { format, unit } = metrics[metric];
  return unit === "rate" ? format.format(value) : `${format.format(value)} ${unit}`;
}

export function SupplierDemo({ suppliers }: { suppliers: Supplier[] }) {
  const [selected, setSelected] = useState(suppliers[0].supplier_id);
  const [metric, setMetric] = useState<MonthlyMetric>("otd_rate");
  const supplier = suppliers.find(({ supplier_id }) => supplier_id === selected) ?? suppliers[0];
  const ceiling = metrics[metric].unit === "rate" ? 1 : Math.max(1, ...supplier.monthly.map((month) => month[metric] ?? 0));

  return (
    <div className="demo-dashboard">
      <section className="demo-panel" aria-labelledby="supplier-scorecard">
        <div className="demo-panel-top">
          <div>
            <h2 id="supplier-scorecard">Supplier scorecard</h2>
            <p className="demo-small muted">Synthetic data · {suppliers.length} suppliers</p>
          </div>
          <div className="demo-control">
            <label htmlFor="partflow-supplier">Supplier</label>
            <select id="partflow-supplier" value={selected} onChange={(event) => setSelected(event.target.value)}>
              {suppliers.map(({ supplier_id, supplier_name }) => <option value={supplier_id} key={supplier_id}>{supplier_name}</option>)}
            </select>
          </div>
        </div>
        <div className="demo-supplier" aria-live="polite">
          <h3>{supplier.supplier_name}</h3>
          <p className="muted demo-small">{supplier.supplier_id} · {supplier.tier} · {supplier.country} · {supplier.shipment_count ?? 0} shipments</p>
        </div>
        <dl className="demo-metrics demo-scorecard">
          <div><dt>Supplier score</dt><dd className="demo-score">{decimal.format(supplier.composite_score)}<small> / 100</small></dd></div>
          {(Object.keys(metrics) as MonthlyMetric[]).map((key) => (
            <div key={key}><dt>{metrics[key].label}</dt><dd>{formatMetric(key, supplier[key])}</dd></div>
          ))}
        </dl>
      </section>
      <section className="demo-panel" aria-labelledby="monthly-performance">
        <div className="demo-panel-top">
          <h2 id="monthly-performance">Monthly performance</h2>
          <div className="demo-control">
            <label htmlFor="partflow-metric">Chart metric</label>
            <select id="partflow-metric" value={metric} onChange={(event) => setMetric(event.target.value as MonthlyMetric)}>
              {Object.entries(metrics).map(([key, { label }]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </div>
        </div>
        <figure className="demo-chart">
          <figcaption className="demo-small muted">{metrics[metric].label} · {formatMetric(metric, 0)} to {formatMetric(metric, ceiling)}</figcaption>
          <ul className="demo-chart-bars" aria-hidden="true">
            {supplier.monthly.map((month) => (
              <li key={month.month} title={`${monthYear.format(new Date(month.month))}: ${formatMetric(metric, month[metric])}`}>
                <span className="demo-bar-track">
                  {month[metric] !== null && <span className="demo-bar" style={{ height: `${(month[metric] / ceiling) * 100}%` }} />}
                </span>
                <span>{monthOnly.format(new Date(month.month))}</span>
              </li>
            ))}
          </ul>
        </figure>
        <div className="demo-table-wrap" role="region" aria-label="Monthly supplier metrics" tabIndex={0}>
          <table className="demo-table">
            <thead>
              <tr><th scope="col">Month</th><th scope="col">Shipments</th><th scope="col">On-time delivery</th><th scope="col">Fill rate</th><th scope="col">Lead time</th><th scope="col">Defects / million</th></tr>
            </thead>
            <tbody>
              {supplier.monthly.map((month) => (
                <tr key={month.month}>
                  <th scope="row">{monthYear.format(new Date(month.month))}</th>
                  <td>{month.shipment_count ?? "—"}</td>
                  <td>{formatMetric("otd_rate", month.otd_rate)}</td>
                  <td>{formatMetric("fill_rate", month.fill_rate)}</td>
                  <td>{formatMetric("avg_lead_time_days", month.avg_lead_time_days)}</td>
                  <td>{formatMetric("defect_ppm", month.defect_ppm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
