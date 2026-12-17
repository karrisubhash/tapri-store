import { useEffect, useRef, useState } from "react";
import { AddressPicker } from "../components/AddressPicker";
import { ArrowLeftIcon, LockIcon } from "../components/Icons";
import { PaymentForm } from "../components/PaymentForm";
import { PriceBreakdown, SavingsBanner } from "../components/PriceBreakdown";
import { ProductArt } from "../components/ProductArt";
import { formatINR } from "../lib/money";
import { describeMethod, emptyDraft, FAILING_UPI_ID, isCodAllowed, isDraftValid, type PaymentDraft } from "../lib/payment";
import { navigate } from "../lib/router";
import { useStore } from "../state/store";
import type { Order } from "../state/types";

const newOrderId = (now: Date) => {
  const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
  const rand = Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
  return `TAP-${ymd}-${rand}`;
};

export function Checkout() {
  const { state, lines, coupon, totals, dispatch } = useStore();
  const [draft, setDraft] = useState<PaymentDraft>(() =>
    emptyDraft(state.lastMethod && (state.lastMethod !== "cod" || isCodAllowed(totals.payable)) ? state.lastMethod : "upi"),
  );
  const [phase, setPhase] = useState<"idle" | "processing" | "failed">("idle");
  const busy = useRef(false); // blocks a second tap in the same tick, before React re-renders
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const valid = isDraftValid(draft, totals.payable);
  const address = state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];
  const change = (d: PaymentDraft) => { setDraft(d); if (phase === "failed") setPhase("idle"); };

  const pay = () => {
    if (busy.current || !valid || !address) return;
    busy.current = true;
    setPhase("processing");
    timer.current = window.setTimeout(() => {
      // Mocked gateway: this one UPI id always fails so the retry path can be seen.
      if (draft.method === "upi" && draft.upiId.trim().toLowerCase() === FAILING_UPI_ID) {
        busy.current = false;
        setPhase("failed");
        return;
      }
      const now = new Date();
      const eta = new Date(now.getTime() + 3 * 24 * 3600 * 1000);
      const order: Order = {
        id: newOrderId(now), placedAt: now.toISOString(), eta: eta.toISOString(),
        method: draft.method, methodLabel: describeMethod(draft),
        items: lines.map((l) => ({ name: l.product.name, variantLabel: l.product.variantLabel, variant: l.variant, qty: l.qty, price: l.product.price })),
        totals, couponCode: coupon?.code ?? null, address,
      };
      dispatch({ type: "PLACE_ORDER", order, method: draft.method });
      navigate("/success");
    }, 1800);
  };

  const processing = phase === "processing";
  const payLabel = processing ? <><span className="processing" aria-hidden /> Processing…</> : draft.method === "cod" ? `Place order · ${formatINR(totals.payable)}` : `Pay ${formatINR(totals.payable)}`;

  return (
    <>
      <a className="back" href="#/bag"><ArrowLeftIcon width={18} height={18} /> Back to bag</a>
      <div className="page-title"><h1>Checkout</h1></div>
      <p className="sr-only" role="status">{processing ? "Processing your payment" : ""}</p>
      <div className="two-col">
        <div>
          <section className="panel block" aria-labelledby="addr-h">
            <h2 id="addr-h">Deliver to</h2>
            <AddressPicker addresses={state.addresses} selectedId={state.selectedAddressId}
              onSelect={(id) => dispatch({ type: "SELECT_ADDRESS", id })} onAdd={(a) => dispatch({ type: "ADD_ADDRESS", address: a })} />
          </section>

          <section className="panel block" aria-labelledby="pay-h">
            <h2 id="pay-h">Payment</h2>
            {phase === "failed" && (
              <div className="notice err pay-fail" role="alert">
                <b>Payment failed.</b> Your bank declined the UPI request, and you have not been charged. Try again, or pick another way to pay.
                <div style={{ marginTop: 8 }}><button className="btn btn-small" onClick={pay}>Retry payment</button></div>
              </div>
            )}
            <PaymentForm draft={draft} payable={totals.payable} onChange={change} />
          </section>
        </div>

        <aside className="panel summary sticky" aria-label="Order summary">
          <h2>Order summary</h2>
          <ul className="summary-items">
            {lines.map((l) => (
              <li key={l.key}>
                <span className="thumb"><ProductArt product={l.product} size="thumb" /></span>
                <span>{l.product.name}<br /><small className="field-hint">{l.variant} · Qty {l.qty}</small></span>
                <span className="n">{formatINR(l.product.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <PriceBreakdown totals={totals} couponCode={coupon?.code ?? null} />
          <SavingsBanner totals={totals} />
          <div className="cta-bar desktop-cta">
            <button className="btn btn-block btn-lg btn-dark" disabled={!valid || processing} onClick={pay} aria-busy={processing}>{payLabel}</button>
            {!valid && <p className="field-hint" style={{ marginTop: 8 }}>Complete the payment details to continue.</p>}
          </div>
          <p className="secure"><LockIcon width={16} height={16} /> Your details stay on this device. No real payment happens.</p>
        </aside>
      </div>

      <div className="mobile-bar">
        <div className="amt"><small>Amount payable</small>{formatINR(totals.payable)}</div>
        <button className="btn btn-lg btn-dark" disabled={!valid || processing} onClick={pay} aria-busy={processing}>{payLabel}</button>
      </div>
    </>
  );
}
