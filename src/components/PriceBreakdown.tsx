import { formatINR, formatOff } from "../lib/money";
import type { Totals } from "../lib/pricing";

export function SavingsBanner({ totals }: { totals: Totals }) {
  if (totals.totalSavings <= 0) return null;
  return <p className="savings" role="note">✦ You're saving <b>{formatINR(totals.totalSavings)}</b> on this order</p>;
}

export function PriceBreakdown({ totals, couponCode }: { totals: Totals; couponCode: string | null }) {
  return (
    <dl className="breakdown">
      <div><dt>Total MRP ({totals.itemCount} {totals.itemCount === 1 ? "item" : "items"})</dt><dd>{formatINR(totals.totalMrp)}</dd></div>
      <div className="good"><dt>Discount on MRP</dt><dd>{formatOff(totals.productDiscount)}</dd></div>
      {totals.couponDiscount > 0 && <div className="good"><dt>Coupon ({couponCode})</dt><dd>{formatOff(totals.couponDiscount)}</dd></div>}
      <div><dt>Delivery fee</dt><dd>{totals.deliveryFee === 0 ? <span className="free">FREE</span> : formatINR(totals.deliveryFee)}</dd></div>
      <div className="total"><dt>Amount payable</dt><dd>{formatINR(totals.payable)}</dd></div>
    </dl>
  );
}
