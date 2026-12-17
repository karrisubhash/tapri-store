import type { MethodId } from "../lib/payment";
import type { Totals } from "../lib/pricing";

export type { MethodId };

export interface Line {
  key: string; // `${productId}|${variant}` - the same product in two sizes is two lines
  productId: string;
  variant: string;
  qty: number;
}

export interface Address {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  name: string;
  variantLabel: string;
  variant: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  placedAt: string; // ISO timestamp
  eta: string; // ISO date of the estimated delivery
  method: MethodId;
  methodLabel: string; // e.g. "Visa ending 1111". Never the full card number.
  items: OrderItem[];
  totals: Totals;
  couponCode: string | null;
  address: Address;
}

export interface Toast {
  id: number;
  text: string;
  tone: "ok" | "info" | "error";
  canUndo?: boolean;
}

export interface State {
  bag: Line[];
  wishlist: string[];
  couponCode: string | null;
  addresses: Address[];
  selectedAddressId: string;
  lastMethod: MethodId | null;
  order: Order | null;
  // Not persisted:
  toast: Toast | null;
  undo: { line: Line; index: number; couponCode: string | null } | null;
}
