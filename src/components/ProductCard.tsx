import type { Product } from "../data/products";
import { discountPercent, formatINR } from "../lib/money";
import { HeartIcon } from "./Icons";
import { ProductArt } from "./ProductArt";

interface Props {
  product: Product;
  wished: boolean;
  inBag: number;
  onToggleWish: () => void;
  onAdd: (opener: HTMLElement) => void;
}

export function ProductCard({ product: p, wished, inBag, onToggleWish, onAdd }: Props) {
  const off = discountPercent(p.price, p.mrp);
  return (
    <li className="card">
      <div className="card-art">
        <ProductArt product={p} />
        <span className="chip off">{off}% OFF</span>
        <button className={`wish ${wished ? "on" : ""}`} onClick={onToggleWish} aria-pressed={wished} aria-label={wished ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}>
          <HeartIcon filled={wished} />
        </button>
        {inBag > 0 && <span className="chip inbag">{inBag} in bag</span>}
      </div>
      <div className="card-body">
        <p className="brand-name">{p.brand}</p>
        <h3>{p.name}</h3>
        <p className="price-row">
          <span className="price">{formatINR(p.price)}</span>
          <s className="mrp"><span className="sr-only">MRP </span>{formatINR(p.mrp)}</s>
          <span className="pct">{off}% off</span>
        </p>
        <button className="btn btn-block" onClick={(e) => onAdd(e.currentTarget)} aria-label={`Add to bag, ${p.name}`}>Add to bag</button>
      </div>
    </li>
  );
}
