import type { Coupon } from "../data/coupons";
import { COUPONS } from "../data/coupons";
import type { Product } from "../data/products";
import { formatINR } from "./money";

export const FREE_DELIVERY_ABOVE = 999; // free when the subtotal is MORE than this
export const DELIVERY_FEE = 49;
export const MAX_QTY = 10;

export interface PricedLine {
  product: Product;
  variant: string;
  qty: number;
}

export interface Totals {
  itemCount: number;
  totalMrp: number; // sum of MRP x qty
  subtotal: number; // sum of selling price x qty
  productDiscount: number; // totalMrp - subtotal
  couponDiscount: number;
  deliveryFee: number;
  payable: number;
  totalSavings: number; // product discount + coupon discount
  freeDeliveryGap: number; // rupees still needed for free delivery (0 when already free or bag empty)
}

export type CouponStatus = { ok: true; discount: number } | { ok: false; reason: string };

const endOfDayIST = (isoDate: string) => new Date(`${isoDate}T23:59:59+05:30`).getTime();

const prettyDate = (isoDate: string) =>
  new Date(`${isoDate}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** How much a coupon would take off a given subtotal, ignoring eligibility. Whole rupees, never more than the subtotal. */
export function couponAmount(coupon: Coupon, subtotal: number): number {
  const raw = coupon.type === "flat" ? coupon.value : Math.floor((subtotal * coupon.value) / 100);
  const capped = coupon.maxDiscount !== undefined ? Math.min(raw, coupon.maxDiscount) : raw;
  return Math.max(0, Math.min(capped, subtotal));
}

/** Can this coupon be used on this subtotal right now? If not, say why in words a shopper understands. */
export function couponStatus(coupon: Coupon, subtotal: number, now: number = Date.now()): CouponStatus {
  if (now > endOfDayIST(coupon.expires)) return { ok: false, reason: `Expired on ${prettyDate(coupon.expires)}` };
  if (subtotal < coupon.minOrder) return { ok: false, reason: `Add ${formatINR(coupon.minOrder - subtotal)} more to unlock` };
  return { ok: true, discount: couponAmount(coupon, subtotal) };
}

export const findCoupon = (code: string): Coupon | undefined => {
  const wanted = code.trim().toUpperCase();
  return COUPONS.find((c) => c.code === wanted);
};

export const computeSubtotal = (lines: PricedLine[]): number => lines.reduce((s, l) => s + l.product.price * l.qty, 0);

export function computeTotals(lines: PricedLine[], coupon: Coupon | null, now: number = Date.now()): Totals {
  const itemCount = lines.reduce((s, l) => s + l.qty, 0);
  const totalMrp = lines.reduce((s, l) => s + l.product.mrp * l.qty, 0);
  const subtotal = computeSubtotal(lines);
  const productDiscount = totalMrp - subtotal;
  const status = coupon ? couponStatus(coupon, subtotal, now) : null;
  const couponDiscount = status && status.ok ? status.discount : 0;
  const deliveryFee = subtotal === 0 || subtotal > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const payable = subtotal - couponDiscount + deliveryFee;
  const freeDeliveryGap = subtotal > 0 && deliveryFee > 0 ? FREE_DELIVERY_ABOVE + 1 - subtotal : 0;
  return {
    itemCount, totalMrp, subtotal, productDiscount, couponDiscount, deliveryFee, payable,
    totalSavings: productDiscount + couponDiscount, freeDeliveryGap,
  };
}

/** The coupon that saves the most on this subtotal (on a tie the first one in the list wins). */
export function bestCoupon(subtotal: number, now: number = Date.now()): Coupon | null {
  let best: Coupon | null = null;
  let bestDiscount = 0;
  for (const c of COUPONS) {
    const s = couponStatus(c, subtotal, now);
    if (s.ok && s.discount > bestDiscount) {
      best = c;
      bestDiscount = s.discount;
    }
  }
  return best;
}
