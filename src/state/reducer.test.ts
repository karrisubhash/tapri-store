import { describe, expect, it } from "vitest";
import { initialState, reducer, type Action } from "./reducer";
import type { State } from "./types";

const run = (actions: Action[], from: State = initialState) => actions.reduce(reducer, from);

describe("bag", () => {
  it("merges the same product and variant, keeps different variants apart", () => {
    const s = run([
      { type: "ADD_TO_BAG", productId: "p01", variant: "M" },
      { type: "ADD_TO_BAG", productId: "p01", variant: "M" },
      { type: "ADD_TO_BAG", productId: "p01", variant: "L" },
    ]);
    expect(s.bag.map((l) => [l.variant, l.qty])).toEqual([["M", 2], ["L", 1]]);
  });
  it("keeps quantity between 1 and 10", () => {
    const s = run([{ type: "ADD_TO_BAG", productId: "p01", variant: "M" }, { type: "SET_QTY", key: "p01|M", qty: 99 }]);
    expect(s.bag[0].qty).toBe(10);
    expect(run([{ type: "SET_QTY", key: "p01|M", qty: 0 }], s).bag[0].qty).toBe(1);
  });
  it("undo puts a removed line back where it was", () => {
    const s = run([
      { type: "ADD_TO_BAG", productId: "p01", variant: "M" },
      { type: "ADD_TO_BAG", productId: "p07", variant: "Ink black" },
      { type: "REMOVE_LINE", key: "p01|M" },
      { type: "UNDO_REMOVE" },
    ]);
    expect(s.bag.map((l) => l.productId)).toEqual(["p01", "p07"]);
  });
  it("changing to a variant already in the bag merges the lines", () => {
    const s = run([
      { type: "ADD_TO_BAG", productId: "p01", variant: "M" },
      { type: "ADD_TO_BAG", productId: "p01", variant: "L" },
      { type: "CHANGE_VARIANT", key: "p01|L", variant: "M" },
    ]);
    expect(s.bag).toHaveLength(1);
    expect(s.bag[0].qty).toBe(2);
  });
});

describe("coupon stays in sync with the bag", () => {
  const withCoupon = () =>
    run([
      { type: "ADD_TO_BAG", productId: "p04", variant: "M" }, // 1,799
      { type: "APPLY_COUPON", code: "tapri250" },
    ]);
  it("applies a valid coupon in any letter case", () => {
    expect(withCoupon().couponCode).toBe("TAPRI250");
  });
  it("refuses a coupon the bag does not qualify for", () => {
    const s = run([{ type: "ADD_TO_BAG", productId: "p16", variant: "Ink black" }, { type: "APPLY_COUPON", code: "TAPRI250" }]);
    expect(s.couponCode).toBeNull();
  });
  it("drops the coupon, with a message, when the bag falls below its minimum", () => {
    const s = run([{ type: "REMOVE_LINE", key: "p04|M" }], withCoupon());
    expect(s.couponCode).toBeNull();
    expect(s.toast?.text).toContain("TAPRI250 was removed");
    expect(s.toast?.canUndo).toBe(true);
  });
  it("undoing the removal brings the coupon back too", () => {
    const s = run([{ type: "REMOVE_LINE", key: "p04|M" }, { type: "UNDO_REMOVE" }], withCoupon());
    expect(s.bag).toHaveLength(1);
    expect(s.couponCode).toBe("TAPRI250");
  });
  it("placing an order empties the bag and the coupon", () => {
    const s = withCoupon();
    const done = reducer(s, { type: "PLACE_ORDER", method: "upi", order: { id: "T1" } as never });
    expect(done.bag).toEqual([]);
    expect(done.couponCode).toBeNull();
    expect(done.order?.id).toBe("T1");
  });
});
