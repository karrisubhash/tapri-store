export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: "flat" | "percent";
  value: number; // rupees for flat, percent for percent
  maxDiscount?: number; // cap for percent coupons
  minOrder: number; // on the bag subtotal (after product discounts, before delivery)
  expires: string; // yyyy-mm-dd, valid through the end of that day (IST)
  terms: string[];
}

export const COUPONS: Coupon[] = [
  {
    code: "FIRST100", title: "₹100 off your first bag", description: "Flat ₹100 off on orders of ₹499 or more.",
    type: "flat", value: 100, minOrder: 499, expires: "2027-06-30",
    terms: ["Valid once per customer.", "Cannot be combined with another coupon.", "Not applicable on delivery charges."],
  },
  {
    code: "CHAI15", title: "15% off, up to ₹300", description: "15% off on orders of ₹999 or more, capped at ₹300.",
    type: "percent", value: 15, maxDiscount: 300, minOrder: 999, expires: "2027-06-30",
    terms: ["Discount is calculated on the bag value after product discounts.", "Maximum saving ₹300 per order.", "Cannot be combined with another coupon."],
  },
  {
    code: "TAPRI250", title: "₹250 off the bag", description: "Flat ₹250 off on orders of ₹1,499 or more.",
    type: "flat", value: 250, minOrder: 1499, expires: "2027-06-30",
    terms: ["Cannot be combined with another coupon.", "Not applicable on delivery charges."],
  },
  {
    code: "BIGBHAI20", title: "20% off, up to ₹600", description: "20% off on orders of ₹2,999 or more, capped at ₹600.",
    type: "percent", value: 20, maxDiscount: 600, minOrder: 2999, expires: "2027-06-30",
    terms: ["Discount is calculated on the bag value after product discounts.", "Maximum saving ₹600 per order.", "Cannot be combined with another coupon."],
  },
  {
    code: "JUGAAD500", title: "₹500 off big bags", description: "Flat ₹500 off on orders of ₹4,499 or more.",
    type: "flat", value: 500, minOrder: 4499, expires: "2027-06-30",
    terms: ["Cannot be combined with another coupon.", "Not applicable on delivery charges."],
  },
  {
    code: "DIWALI25", title: "Festive 25% off", description: "25% off up to ₹500 on orders of ₹1,999 or more.",
    type: "percent", value: 25, maxDiscount: 500, minOrder: 1999, expires: "2026-11-15",
    terms: ["Festive offer, now ended."],
  },
];
