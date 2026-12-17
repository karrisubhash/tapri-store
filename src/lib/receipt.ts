import { formatINR } from "./money";
import type { Order } from "../state/types";

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });

export const formatEta = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

/** Plain-text receipt for the "Download receipt" button. */
export function receiptText(o: Order): string {
  const t = o.totals;
  const lines = [
    "TAPRI SUPPLY CO. - ORDER RECEIPT (demo store, nothing was charged)",
    "================================================================",
    `Order ID:        ${o.id}`,
    `Placed on:       ${formatDateTime(o.placedAt)}`,
    `Payment method:  ${o.methodLabel}`,
    `Delivering to:   ${o.address.name}, ${o.address.line1}, ${o.address.city}, ${o.address.state} ${o.address.pincode}`,
    `Estimated by:    ${formatEta(o.eta)}`,
    "",
    "ITEMS",
    ...o.items.map((i) => `  ${i.qty} x ${i.name} (${i.variantLabel}: ${i.variant})  ${formatINR(i.price * i.qty)}`),
    "",
    `Total MRP:        ${formatINR(t.totalMrp)}`,
    `Discount on MRP: -${formatINR(t.productDiscount)}`,
    ...(t.couponDiscount > 0 ? [`Coupon ${o.couponCode}: -${formatINR(t.couponDiscount)}`] : []),
    `Delivery fee:     ${t.deliveryFee === 0 ? "FREE" : formatINR(t.deliveryFee)}`,
    `AMOUNT ${o.method === "cod" ? "TO PAY ON DELIVERY" : "PAID"}: ${formatINR(t.payable)}`,
    "",
    "Made with love by Subhash Karri",
  ];
  return lines.join("\r\n");
}
