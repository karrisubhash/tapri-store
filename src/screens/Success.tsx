import type { CSSProperties } from "react";
import { PriceBreakdown } from "../components/PriceBreakdown";
import { formatINR } from "../lib/money";
import { navigate } from "../lib/router";
import { formatDateTime, formatEta, receiptText } from "../lib/receipt";
import { useStore } from "../state/store";

const COLORS = ["#ffb703", "#ff4b2b", "#00a896", "#ff9ecb", "#4cc9f0", "#c8b6ff"];

export function Success() {
  const { state, dispatch } = useStore();
  const o = state.order;
  if (!o) return null;
  const cod = o.method === "cod";

  const download = () => {
    const url = URL.createObjectURL(new Blob([receiptText(o)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${o.id}-receipt.txt`; a.click();
    URL.revokeObjectURL(url);
  };
  const keepShopping = () => { dispatch({ type: "FINISH_ORDER" }); navigate("/"); };

  return (
    <section className="success" aria-labelledby="done-h">
      <div className="stamp" aria-hidden>
        <svg viewBox="0 0 150 150">
          <circle className="disc" cx="75" cy="75" r="62" fill="#00a896" stroke="#141414" strokeWidth="5" />
          <circle className="ring" cx="75" cy="75" r="52" fill="none" stroke="#fff4dc" strokeWidth="4" strokeLinecap="round" />
          <path className="tick" d="M50 77l17 17 34-38" fill="none" stroke="#141414" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="confetti">
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2, d = 95 + (i % 3) * 22;
            return <i key={i} style={{ "--x": `${Math.cos(a) * d}px`, "--y": `${Math.sin(a) * d}px`, "--r": `${i * 47}deg`, background: COLORS[i % COLORS.length] } as CSSProperties} />;
          })}
        </div>
      </div>
      <h1 id="done-h">{cod ? "Order placed!" : "Payment done. Order confirmed!"}</h1>
      <p className="sub">We've told the tapri. Your order is being packed.</p>

      <div className="panel receipt">
        <dl className="facts">
          <div><dt>Order ID</dt><dd>{o.id}</dd></div>
          <div><dt>{cod ? "To pay on delivery" : "Amount paid"}</dt><dd>{formatINR(o.totals.payable)}</dd></div>
          <div><dt>Payment method</dt><dd>{o.methodLabel}</dd></div>
          <div><dt>Date and time</dt><dd>{formatDateTime(o.placedAt)}</dd></div>
          <div><dt>Estimated delivery</dt><dd>{formatEta(o.eta)}</dd></div>
          <div><dt>Delivering to</dt><dd>{o.address.name}, {o.address.city} {o.address.pincode}</dd></div>
        </dl>
        <ul className="order-items" aria-label="Items in this order">
          {o.items.map((i, idx) => (
            <li key={idx}><span>{i.qty} × {i.name} <small className="field-hint">({i.variantLabel}: {i.variant})</small></span><span>{formatINR(i.price * i.qty)}</span></li>
          ))}
        </ul>
        <PriceBreakdown totals={o.totals} couponCode={o.couponCode} />
      </div>

      <div className="success-actions">
        <button className="btn btn-lg btn-dark" onClick={keepShopping}>Continue shopping</button>
        <button className="btn btn-lg btn-ghost" onClick={download}>Download receipt</button>
      </div>
    </section>
  );
}
