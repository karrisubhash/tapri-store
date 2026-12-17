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
  const closeRef = useRef(onClose); // always the latest onClose, without re-running the effect below
  closeRef.current = onClose;

  // Everything the keyboard can land on inside the sheet. In a radio group only one radio is a tab stop.
  const tabbables = (): HTMLElement[] => {
    const root = ref.current;
    if (!root) return [];
    const buttons = [...root.querySelectorAll<HTMLElement>("button:not(:disabled)")];
    const radios = [...root.querySelectorAll<HTMLInputElement>("input[type=radio]")];
    const stop = radios.find((r) => r.checked) ?? radios[0];
    return [...(stop ? [stop] : []), ...buttons].sort((x, y) => (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  };

  useEffect(() => {
    // Start on the first size, not on the close button.
    ref.current?.querySelector<HTMLElement>("input[type=radio]")?.focus();
    document.body.classList.add("no-scroll");
    let backwards = false;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") backwards = e.shiftKey;
    };
    // Focus trap: if focus ever lands outside the sheet, bring it back (to the last stop when tabbing backwards).
    const onFocusIn = (e: FocusEvent) => {
      if (ref.current?.contains(e.target as Node)) return;
      const stops = tabbables();
      (backwards ? stops[stops.length - 1] : stops[0])?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.body.classList.remove("no-scroll");
      opener?.focus();
    };
  }, [opener]);

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ref={ref}>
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
