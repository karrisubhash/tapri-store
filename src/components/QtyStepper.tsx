import { MAX_QTY } from "../lib/pricing";
import { MinusIcon, PlusIcon } from "./Icons";

export function QtyStepper({ qty, name, onChange }: { qty: number; name: string; onChange: (q: number) => void }) {
  return (
    <div className="qty" role="group" aria-label={`Quantity for ${name}`}>
      <button onClick={() => onChange(qty - 1)} disabled={qty <= 1} aria-label={`Decrease quantity of ${name}`}><MinusIcon width={18} height={18} /></button>
      <output aria-live="polite">{qty}</output>
      <button onClick={() => onChange(qty + 1)} disabled={qty >= MAX_QTY} aria-label={`Increase quantity of ${name}`}><PlusIcon width={18} height={18} /></button>
    </div>
  );
}
