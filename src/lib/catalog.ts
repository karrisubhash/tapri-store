import type { Category, Product } from "../data/products";
import { discountPercent } from "./money";

export type SortKey = "featured" | "price-asc" | "price-desc" | "discount-desc";
export type PriceBand = "all" | "under-500" | "500-1499" | "1500-2999" | "3000-up";

export const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "discount-desc": "Discount: high to low",
};
export const BAND_LABELS: Record<PriceBand, string> = {
  all: "Any price", "under-500": "Under ₹500", "500-1499": "₹500 to ₹1,499", "1500-2999": "₹1,500 to ₹2,999", "3000-up": "₹3,000 and above",
};

const inBand = (price: number, band: PriceBand): boolean => {
  switch (band) {
    case "under-500": return price < 500;
    case "500-1499": return price >= 500 && price <= 1499;
    case "1500-2999": return price >= 1500 && price <= 2999;
    case "3000-up": return price >= 3000;
    default: return true;
  }
};

export interface Filters {
  query: string;
  category: Category | "All";
  band: PriceBand;
  sort: SortKey;
  wishlistOnly: boolean;
  wishlist: string[];
}

export function applyFilters(products: Product[], f: Filters): Product[] {
  const q = f.query.trim().toLowerCase();
  const list = products.filter((p) =>
    (f.category === "All" || p.category === f.category) &&
    inBand(p.price, f.band) &&
    (!f.wishlistOnly || f.wishlist.includes(p.id)) &&
    (!q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)),
  );
  const sorted = [...list]; // never mutate the catalogue
  if (f.sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
  if (f.sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
  if (f.sort === "discount-desc") sorted.sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp));
  return sorted;
}
