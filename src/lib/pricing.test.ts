import { describe, expect, it } from "vitest";
import { COUPONS } from "../data/coupons";
import { PRODUCTS, type Product } from "../data/products";
import { formatINR, discountPercent } from "./money";
import { cardNumberError, cvvError, describeMethod, detectBrand, draftErrors, emptyDraft, expiryError, formatCardNumber, isCodAllowed, isDraftValid, luhnValid, upiIdError } from "./payment";
import { bestCoupon, computeTotals, couponAmount, couponStatus, findCoupon, type PricedLine } from "./pricing";

const NOW = new Date("2026-12-18T10:00:00+05:30").getTime();
const prod = (id: string): Product => PRODUCTS.find((p) => p.id === id)!;
const line = (id: string, qty = 1): PricedLine => ({ product: prod(id), variant: "M", qty });
const coupon = (code: string) => COUPONS.find((c) => c.code === code)!;

describe("money", () => {
  it("uses Indian digit grouping", () => {
    expect(formatINR(1299)).toBe("₹1,299");
    expect(formatINR(12499)).toBe("₹12,499");
    expect(formatINR(100000)).toBe("₹1,00,000");
  });
  it("rounds the discount percent", () => {
    expect(discountPercent(699, 1299)).toBe(46);
  });
});

describe("totals", () => {
  it("adds up an ordinary bag: MRP - discount - coupon + delivery = payable", () => {
    const t = computeTotals([line("p01", 2), line("p07")], null, NOW); // 2 x 699 + 399
    expect(t.totalMrp).toBe(2 * 1299 + 799);
    expect(t.subtotal).toBe(2 * 699 + 399);
    expect(t.productDiscount).toBe(t.totalMrp - t.subtotal);
    expect(t.deliveryFee).toBe(0);
    expect(t.payable).toBe(1797);
  });
  it("charges 49 delivery at or below 999 and nothing above it", () => {
    expect(computeTotals([line("p16")], null, NOW).deliveryFee).toBe(49); // 149
    const exact = computeTotals([line("p07"), line("p09"), line("p16"), line("p13"), line("p12")], null, NOW); // 399+349+149+249+299 = 1445
    expect(exact.deliveryFee).toBe(0);
    // 999 exactly is not "above 999"
    const at999 = computeTotals([{ product: { ...prod("p01"), price: 999 }, variant: "M", qty: 1 }], null, NOW);
    expect(at999.deliveryFee).toBe(49);
    expect(at999.freeDeliveryGap).toBe(1);
    const at1000 = computeTotals([{ product: { ...prod("p01"), price: 1000 }, variant: "M", qty: 1 }], null, NOW);
    expect(at1000.deliveryFee).toBe(0);
  });
  it("tells the shopper how much more unlocks free delivery", () => {
    const t = computeTotals([line("p16")], null, NOW); // 149
    expect(t.freeDeliveryGap).toBe(851);
    expect(t.payable).toBe(149 + 49);
  });
  it("an empty bag costs nothing", () => {
    const t = computeTotals([], null, NOW);
    expect(t.payable).toBe(0);
    expect(t.deliveryFee).toBe(0);
  });
  it("subtracts a valid coupon from the payable amount", () => {
    const t = computeTotals([line("p04")], coupon("TAPRI250"), NOW); // 1799
    expect(t.couponDiscount).toBe(250);
    expect(t.payable).toBe(1549);
    expect(t.totalSavings).toBe(t.productDiscount + 250);
  });
  it("ignores a coupon whose minimum is no longer met", () => {
    const t = computeTotals([line("p16")], coupon("TAPRI250"), NOW);
    expect(t.couponDiscount).toBe(0);
  });
});

describe("coupons", () => {
  it("flat coupons never exceed the subtotal", () => {
    expect(couponAmount({ ...coupon("TAPRI250"), minOrder: 0 }, 150)).toBe(150);
  });
  it("percent coupons round down and respect the cap", () => {
    expect(couponAmount(coupon("CHAI15"), 1001)).toBe(150); // 150.15 -> 150
    expect(couponAmount(coupon("CHAI15"), 4000)).toBe(300); // 600 capped
    expect(couponAmount(coupon("BIGBHAI20"), 3500)).toBe(600); // 700 capped
  });
  it("explains why a coupon is locked", () => {
    const s = couponStatus(coupon("TAPRI250"), 1259, NOW);
    expect(s).toEqual({ ok: false, reason: "Add ₹240 more to unlock" });
  });
  it("accepts a coupon exactly at its minimum order", () => {
    expect(couponStatus(coupon("TAPRI250"), 1499, NOW)).toEqual({ ok: true, discount: 250 });
  });
  it("marks an expired coupon as expired", () => {
    expect(couponStatus(coupon("DIWALI25"), 5000, NOW)).toEqual({ ok: false, reason: "Expired on 15 Nov 2026" });
  });
  it("is still valid through the last day", () => {
    const lastDay = new Date("2027-06-30T23:00:00+05:30").getTime();
    expect(couponStatus(coupon("CHAI15"), 2000, lastDay).ok).toBe(true);
    const after = new Date("2027-07-01T00:30:00+05:30").getTime();
    expect(couponStatus(coupon("CHAI15"), 2000, after).ok).toBe(false);
  });
  it("finds codes ignoring case and spaces", () => {
    expect(findCoupon("  chai15 ")?.code).toBe("CHAI15");
    expect(findCoupon("NOPE")).toBeUndefined();
  });
  it("picks the coupon that saves the most", () => {
    expect(bestCoupon(3500, NOW)?.code).toBe("BIGBHAI20"); // 600 beats 300 and 250
    expect(bestCoupon(1600, NOW)?.code).toBe("TAPRI250"); // flat 250 beats 15% = 240
    expect(bestCoupon(1900, NOW)?.code).toBe("CHAI15"); // 15% = 285 beats flat 250
  });
  it("returns nothing when no coupon applies", () => {
    expect(bestCoupon(300, NOW)).toBeNull();
  });
});

describe("payment rules", () => {
  it("allows cash on delivery only under 5,000", () => {
    expect(isCodAllowed(4999)).toBe(true);
    expect(isCodAllowed(5000)).toBe(false);
  });
  it("groups card numbers in fours", () => {
    expect(formatCardNumber("4111111111111111")).toBe("4111 1111 1111 1111");
    expect(formatCardNumber("41111")).toBe("4111 1");
  });
  it("detects Visa, Mastercard and RuPay", () => {
    expect(detectBrand("4111 1111 1111 1111")).toBe("visa");
    expect(detectBrand("5555 5555 5555 4444")).toBe("mastercard");
    expect(detectBrand("2221 0000 0000 0009")).toBe("mastercard");
    expect(detectBrand("6521 0000 0000 0000")).toBe("rupay");
    expect(detectBrand("6070 0000 0000 0000")).toBe("rupay");
    expect(detectBrand("9999 0000 0000 0000")).toBeNull();
  });
  it("checks the card number with the Luhn rule", () => {
    expect(luhnValid("4111111111111111")).toBe(true);
    expect(luhnValid("4111111111111112")).toBe(false);
    expect(cardNumberError("4111 1111 1111 1111")).toBeNull();
    expect(cardNumberError("4111 1111 1111 1112")).not.toBeNull();
  });
  it("validates expiry and CVV", () => {
    const now = new Date("2026-12-18");
    expect(expiryError("11/26", now)).toBe("This card has expired");
    expect(expiryError("12/26", now)).toBeNull();
    expect(expiryError("13/29", now)).not.toBeNull();
    expect(cvvError("12")).not.toBeNull();
    expect(cvvError("123")).toBeNull();
  });
  it("validates UPI ids", () => {
    expect(upiIdError("subhash@okaxis")).toBeNull();
    expect(upiIdError("fail@upi")).toBeNull();
    expect(upiIdError("subhash")).not.toBeNull();
    expect(upiIdError("a@b")).not.toBeNull();
  });
});

describe("payment form as a whole", () => {
  const NOW_D = new Date("2026-12-18");
  it("UPI needs an app or a valid id", () => {
    expect(isDraftValid(emptyDraft("upi"), 1000, NOW_D)).toBe(false);
    expect(isDraftValid({ ...emptyDraft("upi"), upiApp: "PhonePe" }, 1000, NOW_D)).toBe(true);
    expect(isDraftValid({ ...emptyDraft("upi"), upiId: "bad" }, 1000, NOW_D)).toBe(false);
    expect(isDraftValid({ ...emptyDraft("upi"), upiId: "me@okaxis" }, 1000, NOW_D)).toBe(true);
  });
  it("card needs every field", () => {
    const ok = { ...emptyDraft("card"), cardNumber: "4111 1111 1111 1111", expiry: "12/29", cvv: "123", cardName: "Aarav Mehta" };
    expect(isDraftValid(ok, 1000, NOW_D)).toBe(true);
    expect(isDraftValid({ ...ok, cvv: "" }, 1000, NOW_D)).toBe(false);
    expect(Object.keys(draftErrors(emptyDraft("card"), 1000, NOW_D)).sort()).toEqual(["cardName", "cardNumber", "cvv", "expiry"]);
  });
  it("net banking needs a bank", () => {
    expect(isDraftValid(emptyDraft("netbanking"), 1000, NOW_D)).toBe(false);
    expect(isDraftValid({ ...emptyDraft("netbanking"), bank: "HDFC Bank" }, 1000, NOW_D)).toBe(true);
  });
  it("cash on delivery is refused from 5,000 up", () => {
    expect(isDraftValid(emptyDraft("cod"), 4999, NOW_D)).toBe(true);
    expect(draftErrors(emptyDraft("cod"), 5000, NOW_D).cod).toContain("under ₹5,000");
  });
  it("the receipt never contains the full card number", () => {
    const label = describeMethod({ ...emptyDraft("card"), cardNumber: "4111 1111 1111 1111" });
    expect(label).toBe("Visa ending 1111");
    expect(label).not.toContain("4111 1111");
  });
});
