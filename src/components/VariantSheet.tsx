import { useEffect, useRef, useState } from "react";
import type { Product } from "../data/products";
import { formatINR } from "../lib/money";
import { XIcon } from "./Icons";
import { ProductArt } from "./ProductArt";

interface Props {
  product: Product;
  opener: HTMLElement | null;
  onAdd: (variant: string) => void;
  onClose: () => void;
}

/** Bottom sheet on phones, centred dialog on desktop. Esc / backdrop closes, Tab stays inside, focus returns to the button that opened it. */
export function VariantSheet({ product: p, opener, onAdd, onClose }: Props) {
  const [variant, setVariant] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("input,button")?.focus();
    document.body.classList.add("no-scroll");
    return () => {
      document.body.classList.remove("no-scroll");
      opener?.focus();
    };
  }, [opener]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return onClose();
    if (e.key !== "Tab") return;
    const items = ref.current?.querySelectorAll<HTMLElement>("button:not([disabled]),input");
    if (!items?.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ref={ref} onKeyDown={onKey}>
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close"><XIcon /></button>
        <div className="sheet-head">
          <div className="sheet-art"><ProductArt product={p} size="thumb" /></div>
          <div>
            <p className="brand-name">{p.brand}</p>
            <h2 id="sheet-title">{p.name}</h2>
            <p className="price-row"><span className="price">{formatINR(p.price)}</span><s className="mrp">{formatINR(p.mrp)}</s></p>
          </div>
        </div>
        <fieldset className="variants">
          <legend>Choose a {p.variantLabel.toLowerCase()}</legend>
          <div className="variant-grid">
            {p.variants.map((v) => (
              <label key={v} className={`variant ${variant === v ? "on" : ""}`}>
                <input type="radio" name="variant" value={v} checked={variant === v} onChange={() => setVariant(v)} />
                <span>{v}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button className="btn btn-block btn-lg" disabled={!variant} onClick={() => variant && onAdd(variant)}>
          {variant ? `Add to bag · ${formatINR(p.price)}` : `Pick a ${p.variantLabel.toLowerCase()} to continue`}
        </button>
      </div>
    </div>
  );
}
