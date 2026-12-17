import { useMemo, useState } from "react";
import { CouponCard } from "../components/CouponCard";
import { ArrowLeftIcon } from "../components/Icons";
import { COUPONS, type Coupon } from "../data/coupons";
import { formatINR } from "../lib/money";
import { couponStatus, findCoupon, type CouponStatus } from "../lib/pricing";
import { navigate } from "../lib/router";
import { useStore } from "../state/store";

export function Coupons() {
  const { state, totals, dispatch } = useStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const subtotal = totals.subtotal;
  const bagEmpty = state.bag.length === 0;

  const { available, unavailable } = useMemo(() => {
    const now = Date.now();
    const all = COUPONS.map((c) => ({ c, s: couponStatus(c, subtotal, now) }));
    const ok = all.filter((x): x is { c: Coupon; s: Extract<CouponStatus, { ok: true }> } => x.s.ok).sort((a, b) => b.s.discount - a.s.discount);
    return { available: ok, unavailable: all.filter((x) => !x.s.ok) };
  }, [subtotal]);

  const apply = (c: Coupon) => {
    dispatch({ type: "APPLY_COUPON", code: c.code });
    navigate("/bag"); // applying returns to the bag with the new totals
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const typed = code.trim();
    if (!typed) return setError("Enter a coupon code to apply.");
    const c = findCoupon(typed);
    if (!c) return setError(`"${typed}" is not a valid coupon code. Check the spelling and try again.`);
    const s = couponStatus(c, subtotal);
    if (!s.ok) {
      return setError(s.reason.startsWith("Add")
        ? `${c.code} needs a bag of ${formatINR(c.minOrder)}. Add ${formatINR(c.minOrder - subtotal)} more to use it.`
        : `${c.code} ${s.reason.charAt(0).toLowerCase()}${s.reason.slice(1)}. Try another coupon.`);
    }
    setError(null);
    apply(c);
  };

  return (
    <>
      <a className="back" href="#/bag"><ArrowLeftIcon width={18} height={18} /> Back to bag</a>
      <div className="page-title"><h1>Offers for your bag</h1></div>
      <p className="field-hint" style={{ marginBottom: 14 }}>
        Bag value: <b>{formatINR(subtotal)}</b>. One coupon at a time.
        {bagEmpty && <> Your bag is empty, so every offer is locked. <a href="#/">Add something first.</a></>}
      </p>

      <form className="apply-box" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="code">Have a code?</label>
          <input id="code" value={code} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="Enter coupon code"
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(null); }}
            aria-invalid={error ? true : undefined} aria-describedby={error ? "code-error" : undefined} />
        </div>
        <button className="btn btn-dark" type="submit" style={{ alignSelf: "flex-end" }} disabled={bagEmpty}>Apply</button>
      </form>
      {error && <p className="field-error" id="code-error" role="alert">{error}</p>}

      <h2 className="section-title">Available <small>({available.length})</small></h2>
      {available.length === 0 ? <p className="field-hint">No offer fits this bag yet. See what unlocks below.</p> : (
        <ul className="coupon-list">
          {available.map(({ c, s }, i) => (
            <CouponCard key={c.code} coupon={c} status={s} best={i === 0} applied={state.couponCode === c.code} canApply={!bagEmpty}
              onApply={() => apply(c)} onRemove={() => dispatch({ type: "REMOVE_COUPON" })} />
          ))}
        </ul>
      )}

      {unavailable.length > 0 && (
        <>
          <h2 className="section-title">Unavailable <small>({unavailable.length})</small></h2>
          <ul className="coupon-list">
            {unavailable.map(({ c, s }) => (
              <CouponCard key={c.code} coupon={c} status={s} best={false} applied={false} canApply={false} onApply={() => undefined} onRemove={() => undefined} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
