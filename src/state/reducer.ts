import { COUPONS } from "../data/coupons";
import { getProduct } from "../data/products";
import { formatINR } from "../lib/money";
import { computeSubtotal, couponStatus, MAX_QTY, type PricedLine } from "../lib/pricing";
import type { Address, Line, MethodId, Order, State, Toast } from "./types";

export const SEED_ADDRESSES: Address[] = [
  { id: "a1", label: "Home", name: "Aarav Mehta", phone: "9876543210", line1: "Flat 12, Marine Heights, Beach Road", city: "Visakhapatnam", state: "Andhra Pradesh", pincode: "530003" },
  { id: "a2", label: "Work", name: "Aarav Mehta", phone: "9876543210", line1: "4th Floor, Orbit Tech Park, Madhapur", city: "Hyderabad", state: "Telangana", pincode: "500081" },
];

export const initialState: State = {
  bag: [], wishlist: [], couponCode: null,
  addresses: SEED_ADDRESSES, selectedAddressId: SEED_ADDRESSES[0].id,
  lastMethod: null, order: null, toast: null, undo: null,
};

export type Action =
  | { type: "ADD_TO_BAG"; productId: string; variant: string }
  | { type: "SET_QTY"; key: string; qty: number }
  | { type: "REMOVE_LINE"; key: string }
  | { type: "UNDO_REMOVE" }
  | { type: "CHANGE_VARIANT"; key: string; variant: string }
  | { type: "MOVE_TO_WISHLIST"; key: string }
  | { type: "TOGGLE_WISHLIST"; productId: string }
  | { type: "APPLY_COUPON"; code: string }
  | { type: "REMOVE_COUPON" }
  | { type: "ADD_ADDRESS"; address: Address }
  | { type: "SELECT_ADDRESS"; id: string }
  | { type: "PLACE_ORDER"; order: Order; method: MethodId }
  | { type: "FINISH_ORDER" }
  | { type: "DISMISS_TOAST" };

export const lineKey = (productId: string, variant: string) => `${productId}|${variant}`;

let toastSeq = 0;
const toast = (text: string, tone: Toast["tone"] = "ok", canUndo = false): Toast => ({ id: ++toastSeq, text, tone, canUndo });

/** Merge a line into the bag: the same product + variant just gains quantity. */
function addLine(bag: Line[], productId: string, variant: string, qty: number): Line[] {
  const key = lineKey(productId, variant);
  const existing = bag.find((l) => l.key === key);
  if (!existing) return [...bag, { key, productId, variant, qty: Math.min(qty, MAX_QTY) }];
  return bag.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l));
}

export function priceLines(bag: Line[]): (PricedLine & { key: string })[] {
  const out: (PricedLine & { key: string })[] = [];
  for (const l of bag) {
    const product = getProduct(l.productId);
    if (product) out.push({ key: l.key, product, variant: l.variant, qty: l.qty });
  }
  return out;
}

/**
 * After anything that changes the bag, make sure the applied coupon is still allowed.
 * If it is not (bag fell below the minimum, or it expired), drop it and say why.
 */
export function settleCoupon(state: State): State {
  if (!state.couponCode) return state;
  const coupon = COUPONS.find((c) => c.code === state.couponCode);
  const status = coupon ? couponStatus(coupon, computeSubtotal(priceLines(state.bag))) : null;
  if (coupon && status && status.ok) return state;
  const why = coupon && status && !status.ok && status.reason.startsWith("Add")
    ? `because your bag is now below ${formatINR(coupon.minOrder)}`
    : "because it is no longer valid";
  return { ...state, couponCode: null, toast: toast(`${state.couponCode} was removed ${why}.`, "info") };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TO_BAG": {
      const p = getProduct(action.productId);
      if (!p) return state;
      return settleCoupon({
        ...state,
        bag: addLine(state.bag, action.productId, action.variant, 1),
        toast: toast(`${p.name} (${action.variant}) added to your bag.`),
      });
    }
    case "SET_QTY": {
      const qty = Math.max(1, Math.min(MAX_QTY, Math.floor(action.qty)));
      return settleCoupon({ ...state, bag: state.bag.map((l) => (l.key === action.key ? { ...l, qty } : l)) });
    }
    case "REMOVE_LINE": {
      const index = state.bag.findIndex((l) => l.key === action.key);
      if (index < 0) return state;
      const line = state.bag[index];
      const next = settleCoupon({ ...state, bag: state.bag.filter((l) => l.key !== action.key) });
      // If removing the item also dropped the coupon, say both things in one message and keep the Undo button.
      const couponDropped = Boolean(state.couponCode) && !next.couponCode;
      const name = getProduct(line.productId)?.name ?? "Item";
      const text = couponDropped && next.toast ? `${name} removed. ${next.toast.text}` : `${name} removed.`;
      return { ...next, undo: { line, index, couponCode: state.couponCode }, toast: toast(text, "info", true) };
    }
    case "UNDO_REMOVE": {
      if (!state.undo) return state;
      const { line, index, couponCode } = state.undo;
      const bag = [...state.bag];
      bag.splice(Math.min(index, bag.length), 0, line);
      // Put back the coupon that was dropped with the item; settleCoupon re-checks that it still qualifies.
      return settleCoupon({ ...state, bag, couponCode: state.couponCode ?? couponCode, undo: null, toast: toast("Item put back in your bag.") });
    }
    case "CHANGE_VARIANT": {
      const line = state.bag.find((l) => l.key === action.key);
      if (!line || line.variant === action.variant) return state;
      const rest = state.bag.filter((l) => l.key !== action.key);
      const newKey = lineKey(line.productId, action.variant);
      const target = rest.find((l) => l.key === newKey);
      // Changing to a variant that is already in the bag merges the two lines.
      const bag = target
        ? rest.map((l) => (l.key === newKey ? { ...l, qty: Math.min(l.qty + line.qty, MAX_QTY) } : l))
        : state.bag.map((l) => (l.key === action.key ? { ...l, key: newKey, variant: action.variant } : l));
      return settleCoupon({ ...state, bag });
    }
    case "MOVE_TO_WISHLIST": {
      const line = state.bag.find((l) => l.key === action.key);
      if (!line) return state;
      const wishlist = state.wishlist.includes(line.productId) ? state.wishlist : [...state.wishlist, line.productId];
      return settleCoupon({ ...state, bag: state.bag.filter((l) => l.key !== action.key), wishlist, toast: toast("Moved to your wishlist.") });
    }
    case "TOGGLE_WISHLIST": {
      const has = state.wishlist.includes(action.productId);
      return { ...state, wishlist: has ? state.wishlist.filter((id) => id !== action.productId) : [...state.wishlist, action.productId] };
    }
    case "APPLY_COUPON": {
      const coupon = COUPONS.find((c) => c.code === action.code.trim().toUpperCase());
      if (!coupon) return state;
      const status = couponStatus(coupon, computeSubtotal(priceLines(state.bag)));
      if (!status.ok) return state;
      return { ...state, couponCode: coupon.code, toast: toast(`${coupon.code} applied. You save ${formatINR(status.discount)}.`) };
    }
    case "REMOVE_COUPON":
      return { ...state, couponCode: null, toast: toast("Coupon removed.", "info") };
    case "ADD_ADDRESS":
      return { ...state, addresses: [...state.addresses, action.address], selectedAddressId: action.address.id };
    case "SELECT_ADDRESS":
      return { ...state, selectedAddressId: action.id };
    case "PLACE_ORDER":
      return { ...state, order: action.order, bag: [], couponCode: null, undo: null, lastMethod: action.method, toast: null };
    case "FINISH_ORDER":
      return { ...state, order: null, bag: [], couponCode: null, undo: null };
    case "DISMISS_TOAST":
      return { ...state, toast: null };
    default:
      return state;
  }
}
