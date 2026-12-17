import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { HeartIcon, SearchIcon } from "../components/Icons";
import { ProductCard } from "../components/ProductCard";
import { ProductSkeletons } from "../components/Skeleton";
import { VariantSheet } from "../components/VariantSheet";
import { CATEGORIES, fetchProducts, type Category, type Product } from "../data/products";
import { applyFilters, BAND_LABELS, SORT_LABELS, type PriceBand, type SortKey } from "../lib/catalog";
import { useStore } from "../state/store";

export function Listing() {
  const { state, dispatch } = useStore();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");
  const [band, setBand] = useState<PriceBand>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [sheet, setSheet] = useState<{ product: Product; opener: HTMLElement } | null>(null);

  useEffect(() => {
    let live = true;
    setError(null);
    fetchProducts().then((list) => live && setProducts(list), (e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [attempt]);

  const visible = useMemo(
    () => (products ? applyFilters(products, { query, category, band, sort, wishlistOnly, wishlist: state.wishlist }) : []),
    [products, query, category, band, sort, wishlistOnly, state.wishlist],
  );
  const filtersActive = query !== "" || category !== "All" || band !== "all" || wishlistOnly;
  const clearAll = () => { setQuery(""); setCategory("All"); setBand("all"); setWishlistOnly(false); };
  const inBag = (id: string) => state.bag.filter((l) => l.productId === id).reduce((s, l) => s + l.qty, 0);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Winter drop · 16 pieces</p>
        <h1 id="hero-title">Streetwear for <mark>chai</mark> breaks.</h1>
        <p className="hero-sub">Loud tees, soft hoodies and a very serious kulhad. Free delivery above ₹999.</p>
        <div className="marquee" aria-hidden><span>CHAI · CODE · REPEAT · CHAI · CODE · REPEAT · CHAI · CODE · REPEAT · CHAI · CODE · REPEAT ·</span></div>
      </section>

      <section className="toolbar" aria-label="Find products">
        <div className="search">
          <SearchIcon />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tees, caps, kulhad…" aria-label="Search products" />
        </div>
        <label className="select"><span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => <option key={k} value={k}>{SORT_LABELS[k]}</option>)}
          </select>
        </label>
        <label className="select"><span>Price</span>
          <select value={band} onChange={(e) => setBand(e.target.value as PriceBand)}>
            {(Object.keys(BAND_LABELS) as PriceBand[]).map((k) => <option key={k} value={k}>{BAND_LABELS[k]}</option>)}
          </select>
        </label>
        <div className="chips" role="group" aria-label="Category">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button key={c} className={`chip-btn ${category === c ? "on" : ""}`} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
          ))}
          <button className={`chip-btn wishy ${wishlistOnly ? "on" : ""}`} aria-pressed={wishlistOnly} onClick={() => setWishlistOnly((v) => !v)}>
            <HeartIcon width={16} height={16} filled={wishlistOnly} /> Wishlist ({state.wishlist.length})
          </button>
        </div>
      </section>

      {error ? (
        <EmptyState title="We couldn't load the catalogue" action={<button className="btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>}>
          {error} Check your connection and try again.
        </EmptyState>
      ) : !products ? (
        <ProductSkeletons />
      ) : visible.length === 0 ? (
        <EmptyState title={wishlistOnly && state.wishlist.length === 0 ? "Your wishlist is empty" : "Nothing matches that"} action={filtersActive ? <button className="btn" onClick={clearAll}>Clear all filters</button> : undefined}>
          {wishlistOnly && state.wishlist.length === 0 ? "Tap the heart on anything you like and it will wait for you here." : "Try a different word, or loosen the filters."}
        </EmptyState>
      ) : (
        <>
          <p className="count" aria-live="polite">Showing {visible.length} of {products.length} products</p>
          <ul className="grid">
            {visible.map((p) => (
              <ProductCard
                key={p.id} product={p} inBag={inBag(p.id)} wished={state.wishlist.includes(p.id)}
                onToggleWish={() => dispatch({ type: "TOGGLE_WISHLIST", productId: p.id })}
                onAdd={(opener) => setSheet({ product: p, opener })}
              />
            ))}
          </ul>
        </>
      )}

      {sheet && (
        <VariantSheet
          product={sheet.product} opener={sheet.opener} onClose={() => setSheet(null)}
          onAdd={(variant) => { dispatch({ type: "ADD_TO_BAG", productId: sheet.product.id, variant }); setSheet(null); }}
        />
      )}
    </>
  );
}
