"use client";

import { useRef, useState } from "react";
import { ResetDemo } from "../reset-demo";

const products = [
  { id: "01", name: "Field journal", group: "Paper", price: 18, color: "#244cc7",
    note: "A cobalt, cloth-bound A5 journal with 160 numbered dot-grid pages and an elastic closure." },
  { id: "02", name: "Drafting pens", group: "Writing", price: 12, color: "#e05321",
    note: "Two fine-tip pens with matte orange barrels and black ink. The 0.4 mm tips fit small labels and technical drawings." },
  { id: "03", name: "Archive pouch", group: "Storage", price: 24, color: "#19634e",
    note: "A zippered canvas pouch for folded plans and loose notes. The 24 × 17 cm interior fits an A5 journal." },
  { id: "04", name: "Index wallet", group: "Storage", price: 14, color: "#bf4523",
    note: "A rust-colored document wallet with a snap flap and three pockets for sorting A6 cards." },
  { id: "05", name: "Grid notebook", group: "Paper", price: 10, color: "#363936",
    note: "A pocket notebook with 80 pages of 5 mm graph paper, a charcoal cover, and a lime elastic band." },
  { id: "06", name: "Graphite pencils", group: "Writing", price: 9, color: "#194f47",
    note: "Three cedar pencils in HB, 2B, and 4B for fine lines, diagrams, and shaded sketches." },
];

type Product = typeof products[number];
type Panel = Product | "cart" | "review" | "complete";
const groups = ["All", "Paper", "Writing", "Storage"];
const money = (value: number) => "$" + value.toFixed(2);

function Illustration({ item }: { item: Product }) {
  const { group, id, color } = item;
  const pencil = id === "06";
  return (
    <svg className="seq-art" viewBox="0 0 300 170" aria-hidden="true" fill={color}>
      <g className="seq-object" transform="translate(150 85) rotate(-14)">
        {group === "Paper" ? (
          <g transform={id === "05" ? "scale(.88)" : undefined}>
            <rect x="-46" y="-62" width="94" height="131" rx="5" />
            <rect x="-43" y="-62" width="90" height="128" rx="4" fill="#fcfaf0" />
            <rect x="-46" y="-67" width="94" height="130" rx="5" />
            <path d="M-38 -66V62" stroke="#101a2b" opacity=".35" strokeWidth="2" />
            <path d="M-35 -66V62" stroke="white" opacity=".17" />
            <path d="M33 -67V66" stroke={id === "05" ? "#cef36b" : "#14285e"} strokeWidth="5" />
            <path d="M-26 -45H20M-26 -40H6" stroke="white" strokeWidth="2" />
            <text x="-26" y="47" fill="white" fontSize="10" fontFamily="monospace">AS / {id}</text>
          </g>
        ) : group === "Writing" ? (
          <g transform="rotate(46)">
            {(pencil ? [-21, 0, 21] : [-12, 12]).map((x, index) => (
              <g key={x} transform={`translate(${x} ${index * 6 - 5})`}>
                <rect x="-7" y="-69" width="14" height="126" rx="3" />
                <rect x="-7" y="-69" width="14" height="16" rx="2" fill="#292e35" />
                <path d="M-4 -53V56" stroke="#fff" opacity=".28" strokeWidth="3" />
                <path d="M5 -53V56" stroke="#000" opacity=".18" strokeWidth="3" />
                <path d="M-7 55H7L0 75Z" fill={pencil ? "#ecc490" : "#a4a9ae"} />
                <path d="M-2 69H2L0 76Z" fill="#222" />
                {!pencil && <path d="M5 -63V-27" stroke="#c9cdd0" strokeWidth="3" strokeLinecap="round" />}
                <text transform="rotate(90)" x="5" y="2" fill="white" fontFamily="monospace" fontSize="6">AS / {id}</text>
              </g>
            ))}
          </g>
        ) : (
          <g transform={id === "04" ? "scale(.87)" : undefined}>
            <rect x="-82" y="-49" width="164" height="102" rx="7" />
            <rect x="-77" y="-44" width="154" height="92" rx="4" fill="none" stroke="#fff" strokeDasharray="2 2" opacity=".4" />
            {id === "04" ? (
              <>
                <path d="M-82 -42Q-82 -49 -75 -49H75Q82 -49 82 -42V-28L0 14L-82 -28Z" fill="#e5643b" />
                <circle r="6" cy="2" fill="#e3be79" stroke="#93512e" />
              </>
            ) : (
              <>
                <path d="M-82 -37H82" stroke="#12382e" strokeWidth="7" />
                <path d="M-82 -37H82" stroke="#ccc5aa" strokeWidth="3" strokeDasharray="1 2" />
                <rect x="44" y="-41" width="28" height="8" rx="3" fill="#d5d1bf" />
              </>
            )}
            <rect x="-66" y="14" width="47" height="23" fill="#f5f2df" />
            <text x="-60" y="29" fill="#22332e" fontSize="8" fontFamily="monospace">AS / {id}</text>
          </g>
        )}
      </g>
    </svg>
  );
}

export function Storefront() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [panel, setPanel] = useState<Panel>("cart");
  const modal = useRef<HTMLDialogElement>(null);
  const visible = products.filter((item) =>
    (category === "All" || category === item.group) &&
    [item.name, item.group, item.note].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );
  const lines = products.filter(({ id }) => cart[id] > 0);
  const count = lines.reduce((sum, item) => sum + cart[item.id], 0);
  const total = lines.reduce((sum, item) => sum + cart[item.id] * item.price, 0);

  function show(next: Panel) {
    setPanel(next);
    const dialog = modal.current;
    if (dialog) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      dialog.focus();
    }
  }

  function change(id: string, delta: number) {
    setCart((previous) => ({ ...previous, [id]: Math.max(0, (previous[id] ?? 0) + delta) }));
  }

  function add(item: Product) {
    change(item.id, 1);
    show("cart");
  }

  function resetFilters() {
    setQuery("");
    setCategory("All");
  }

  const close = () => modal.current?.close();

  function reset() {
    setCart({});
    resetFilters();
    setPanel("cart");
    close();
  }

  const title = typeof panel === "object" ? panel.name : panel === "cart" ? "Your cart"
    : panel === "review" ? "Review order" : "Demo complete";

  return (
    <>
    <div className="demo-reset-bar">
      <span className="demo-small">Sample catalog · Cart stays in this tab</span>
      <ResetDemo onReset={reset} />
    </div>
    <section className="seq-shop" aria-label="Sample storefront">
      <header className="seq-bar">
        <h2><span aria-hidden="true">AS</span> Desk supplies</h2>
        <button className="seq-dark" onClick={() => show("cart")}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 8h16l1 13H3L4 8Zm4 0V6a4 4 0 0 1 8 0v2" />
          </svg>
          Cart ({count})
        </button>
      </header>
      <div className="seq-tools">
        <div role="group" aria-label="Product categories">
          {groups.map((group) => (
            <button key={group} aria-pressed={category === group} onClick={() => setCategory(group)}>{group}</button>
          ))}
        </div>
        <input type="search" value={query} aria-label="Search products" placeholder="Search products"
          onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="seq-grid">
        {visible.map((item) => (
          <article key={item.id}>
            <button className="seq-item" aria-label={`View ${item.name}`} onClick={() => show(item)}>
              <Illustration item={item} />
              <span className="seq-meta mono">{item.group} / {item.id}</span>
              <span className="seq-name">{item.name} <span aria-hidden="true">↗</span></span>
            </button>
            <div className="seq-row">
              <strong>{money(item.price)}</strong>
              <button className="seq-add" aria-label={`Add ${item.name} to cart`} onClick={() => add(item)}>Add to cart</button>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && (
        <div className="seq-empty">
          <p role="status">No products match your search.</p>
          <button className="seq-dark" onClick={resetFilters}>Clear filters</button>
        </div>
      )}
      <dialog ref={modal} aria-labelledby="seq-title" onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}>
        <div className="seq-sheet">
          <div className="seq-row">
            <h2 id="seq-title" aria-live="polite">{title}</h2>
            <button aria-label="Close" className="seq-close" onClick={close}>×</button>
          </div>
          {typeof panel === "object" ? (
            <>
              <Illustration item={panel} />
              <p>{panel.note}</p>
              <div className="seq-row">
                <strong>{money(panel.price)}</strong>
                <button className="seq-dark" onClick={() => add(panel)}>Add to cart</button>
              </div>
            </>
          ) : panel === "complete" || !count ? (
            <>
              <p>{panel === "complete" ? "Checkout simulated. No payment was taken and no order was placed." : "Your cart is empty."}</p>
              <button className="seq-dark" onClick={close}>Continue browsing</button>
            </>
          ) : (
            <>
              {lines.map(({ id, name, price }) => (
                <div className="seq-line" key={id}>
                  <div className="seq-row">
                    <strong>{name}</strong>
                    <span>{money(price * cart[id])}</span>
                  </div>
                  {panel === "cart" ? (
                    <div className="seq-step">
                      <button aria-label={`Decrease ${name} quantity`} onClick={() => change(id, -1)}>−</button>
                      <output aria-label={`${name} quantity`}>{cart[id]}</output>
                      <button aria-label={`Increase ${name} quantity`} onClick={() => change(id, 1)}>+</button>
                      <button aria-label={`Remove ${name}`} onClick={() => change(id, -cart[id])}>Remove</button>
                    </div>
                  ) : <p>{cart[id]} × {money(price)}</p>}
                </div>
              ))}
              <div className="seq-row seq-total" aria-live="polite"><strong>Total</strong><strong>{money(total)}</strong></div>
              <p>Simulated checkout · No payment required</p>
              {panel === "cart" ? (
                <>
                  <button className="seq-dark" onClick={() => show("review")}>Review order</button>
                  <button onClick={close}>Continue browsing</button>
                </>
              ) : (
                <>
                  <button className="seq-dark" onClick={() => { setCart({}); resetFilters(); show("complete"); }}>Complete demo order</button>
                  <button onClick={() => show("cart")}>Edit cart</button>
                </>
              )}
            </>
          )}
        </div>
      </dialog>
    </section>
    </>
  );
}
