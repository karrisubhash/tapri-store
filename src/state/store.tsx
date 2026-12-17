import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from "react";
import { COUPONS, type Coupon } from "../data/coupons";
import { getProduct } from "../data/products";
import { MAX_QTY, computeTotals, type PricedLine, type Totals } from "../lib/pricing";
import { initialState, priceLines, reducer, settleCoupon, type Action } from "./reducer";
import type { State } from "./types";

const STORAGE_KEY = "tapri.v1";

/** Read the saved state back, dropping anything that no longer makes sense (deleted products, bad quantities). */
function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<State>;
    const bag = (saved.bag ?? [])
      .filter((l) => getProduct(l.productId)?.variants.includes(l.variant))
      .map((l) => ({ ...l, qty: Math.max(1, Math.min(MAX_QTY, Number(l.qty) || 1)) }));
    const merged: State = {
      ...initialState,
      bag,
      wishlist: (saved.wishlist ?? []).filter((id) => getProduct(id)),
      couponCode: saved.couponCode ?? null,
      addresses: saved.addresses?.length ? saved.addresses : initialState.addresses,
      selectedAddressId: saved.selectedAddressId ?? initialState.selectedAddressId,
      lastMethod: saved.lastMethod ?? null,
      order: saved.order ?? null,
    };
    return { ...settleCoupon(merged), toast: null };
  } catch {
    return initialState;
  }
}

function persist(state: State) {
  try {
    const { toast: _t, undo: _u, ...rest } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
  } catch {
    /* private mode or quota: the app still works, it just will not remember */
  }
}

interface Store {
  state: State;
  dispatch: Dispatch<Action>;
  lines: (PricedLine & { key: string })[];
  coupon: Coupon | null;
  totals: Totals;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => persist(state), [state]);
  const value = useMemo<Store>(() => {
    const lines = priceLines(state.bag);
    const coupon = COUPONS.find((c) => c.code === state.couponCode) ?? null;
    return { state, dispatch, lines, coupon, totals: computeTotals(lines, coupon) };
  }, [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside <StoreProvider>");
  return s;
}
