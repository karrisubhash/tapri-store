import { EmptyState } from "../components/EmptyState";
import { ArrowLeftIcon, TagIcon, TrashIcon } from "../components/Icons";
import { PriceBreakdown, SavingsBanner } from "../components/PriceBreakdown";
import { ProductArt } from "../components/ProductArt";
import { QtyStepper } from "../components/QtyStepper";
import { formatINR } from "../lib/money";
import { bestCoupon, couponAmount, FREE_DELIVERY_ABOVE } from "../lib/pricing";
import { navigate } from "../lib/router";
import { useStore } from "../state/store";

export function Bag() {
  const { lines, coupon, totals, dispatch } = useStore();

  if (lines.length === 0) {
    return (
      <EmptyState title="Your bag is emptier than a tapri at 3 a.m." action={<a className="btn btn-lg" href="#/">Back to shopping</a>}>
        Nothing here yet. Add something loud and come back.
      </EmptyState>
    );
  }

  const offer = !coupon ? bestCoupon(totals.subtotal) : null;
  const progress = Math.min(totals.subtotal, FREE_DELIVERY_ABOVE + 1);
  const goCheckout = () => navigate("/checkout");

  return (
    <>
      <a className="back" href="#/"><ArrowLeftIcon width={18} height={18} /> Keep shopping</a>
      <div className="page-title"><h1>Your bag</h1><span className="count">{totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}</span></div>
      <div className="two-col">
        <ul className="bag-list" aria-label="Items in your bag">
          {lines.map(({ key, product: p, variant, qty }) => (
            <li className="line" key={key}>
              <div className="line-art"><ProductArt product={p} size="thumb" /></div>
              <div>
                <p className="brand-name">{p.brand}</p>
                <h2>{p.name}</h2>
                <div className="line-meta">
                  <label className="field-inline">{p.variantLabel}
                    <select value={variant} aria-label={`${p.variantLabel} for ${p.name}`} onChange={(e) => dispatch({ type: "CHANGE_VARIANT", key, variant: e.target.value })}>
                      {p.variants.map((v) => <option key={v}>{v}</option>)}
                    </select>
                  </label>
                  <QtyStepper qty={qty} name={p.name} onChange={(q) => dispatch({ type: "SET_QTY", key, qty: q })} />
                  <div className="line-price">
                    <span className="price">{formatINR(p.price * qty)}</span>{" "}
                    <s className="mrp"><span className="sr-only">MRP </span>{formatINR(p.mrp * qty)}</s>
                    {qty > 1 && <p className="field-hint">{formatINR(p.price)} each</p>}
                  </div>
                </div>
                <div className="line-actions">
                  <button className="link-btn" onClick={() => dispatch({ type: "MOVE_TO_WISHLIST", key })}>Move to wishlist</button>
                  <button className="link-btn" onClick={() => dispatch({ type: "REMOVE_LINE", key })} aria-label={`Remove ${p.name} from bag`}><TrashIcon width={16} height={16} style={{ verticalAlign: "-3px" }} /> Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="panel sticky" aria-label="Price details">
          {totals.freeDeliveryGap > 0 ? (
            <div className="ship">
              Add <b>{formatINR(totals.freeDeliveryGap)}</b> more for free delivery
              <progress max={FREE_DELIVERY_ABOVE + 1} value={progress} aria-label="Progress to free delivery" />
            </div>
          ) : (
            <div className="ship free-ship">✓ This order gets free delivery</div>
          )}

          {coupon ? (
            <div className="coupon-row">
              <span><TagIcon width={18} height={18} style={{ verticalAlign: "-4px" }} /> <b className="code-chip">{coupon.code}</b> applied</span>
              <button className="link-btn" onClick={() => dispatch({ type: "REMOVE_COUPON" })} aria-label={`Remove coupon ${coupon.code}`}>Remove</button>
            </div>
          ) : (
            <a className="coupon-row" href="#/coupons" style={{ textDecoration: "none" }}>
              <span><TagIcon width={18} height={18} style={{ verticalAlign: "-4px" }} /> <b>Apply coupon</b>{offer ? ` · save up to ${formatINR(couponAmount(offer, totals.subtotal))}` : ""}</span>
              <span aria-hidden>→</span>
            </a>
          )}

          <PriceBreakdown totals={totals} couponCode={coupon?.code ?? null} />
          <SavingsBanner totals={totals} />
          <div className="cta-bar desktop-cta">
            <button className="btn btn-block btn-lg btn-dark" onClick={goCheckout}>Checkout · {formatINR(totals.payable)}</button>
          </div>
        </aside>
      </div>

      <div className="mobile-bar">
        <div className="amt"><small>Amount payable</small>{formatINR(totals.payable)}</div>
        <button className="btn btn-lg btn-dark" onClick={goCheckout}>Checkout</button>
      </div>
    </>
  );
}
