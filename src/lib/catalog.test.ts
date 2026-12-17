import { describe, expect, it } from "vitest";
import { PRODUCTS } from "../data/products";
import { applyFilters, type Filters } from "./catalog";

const base: Filters = { query: "", category: "All", band: "all", sort: "featured", wishlistOnly: false, wishlist: [] };

describe("catalogue filters", () => {
  it("sorts by price both ways", () => {
    const asc = applyFilters(PRODUCTS, { ...base, sort: "price-asc" }).map((p) => p.price);
    const desc = applyFilters(PRODUCTS, { ...base, sort: "price-desc" }).map((p) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    expect(desc).toEqual([...asc].reverse());
  });
  it("sorts by discount percent, highest first", () => {
    const list = applyFilters(PRODUCTS, { ...base, sort: "discount-desc" });
    const pct = list.map((p) => Math.round(((p.mrp - p.price) / p.mrp) * 100));
    expect(pct).toEqual([...pct].sort((a, b) => b - a));
  });
  it("filters by category and price band together", () => {
    const list = applyFilters(PRODUCTS, { ...base, category: "Accessories", band: "under-500" });
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((p) => p.category === "Accessories" && p.price < 500)).toBe(true);
  });
  it("searches name, brand and category", () => {
    expect(applyFilters(PRODUCTS, { ...base, query: "kulhad" }).length).toBeGreaterThan(1);
    expect(applyFilters(PRODUCTS, { ...base, query: "zzzz" })).toEqual([]);
  });
  it("shows only wishlisted items when asked", () => {
    expect(applyFilters(PRODUCTS, { ...base, wishlistOnly: true, wishlist: ["p03"] }).map((p) => p.id)).toEqual(["p03"]);
  });
  it("does not reorder the original list", () => {
    const before = PRODUCTS.map((p) => p.id).join();
    applyFilters(PRODUCTS, { ...base, sort: "price-desc" });
    expect(PRODUCTS.map((p) => p.id).join()).toBe(before);
  });
  it("has at least 12 products", () => expect(PRODUCTS.length).toBeGreaterThanOrEqual(12));
});
