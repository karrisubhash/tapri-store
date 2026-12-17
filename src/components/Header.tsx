import type { Path } from "../lib/router";
import { useStore } from "../state/store";
import { BagIcon, Kulhad } from "./Icons";

const STEPS: { path: Path; label: string }[] = [
  { path: "/bag", label: "Bag" },
  { path: "/coupons", label: "Offers" },
  { path: "/checkout", label: "Pay" },
];

export function Header({ route }: { route: Path }) {
  const { totals } = useStore();
  const n = totals.itemCount;
  const stepIndex = STEPS.findIndex((s) => s.path === route);
  return (
    <header className="site-header">
      <a href="#/" className="brand" aria-label="Tapri Supply Co., home">
        <Kulhad />
        <span className="brand-text"><b>TAPRI</b><i>Supply Co.</i></span>
      </a>
      {stepIndex >= 0 && (
        <ol className="steps" aria-label="Checkout progress">
          {STEPS.map((s, i) => (
            <li key={s.path} className={i === stepIndex ? "on" : i < stepIndex ? "done" : ""} aria-current={i === stepIndex ? "step" : undefined}>
              <span>{i + 1}</span>{s.label}
            </li>
          ))}
        </ol>
      )}
      <a href="#/bag" className="bag-btn" aria-label={`Bag, ${n} ${n === 1 ? "item" : "items"}`}>
        <BagIcon />
        <span key={n} className={`badge ${n ? "pop" : "zero"}`} aria-hidden>{n}</span>
      </a>
    </header>
  );
}
