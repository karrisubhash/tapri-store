import { useId, useState } from "react";
import type { Coupon } from "../data/coupons";
import { formatINR } from "../lib/money";
import type { CouponStatus } from "../lib/pricing";
import { CheckIcon, ChevronIcon, CopyIcon } from "./Icons";

interface Props {
  coupon: Coupon;
  status: CouponStatus;
  best: boolean;
  applied: boolean;
  canApply: boolean;
  onApply: () => void;
  onRemove: () => void;
}

const prettyDate = (iso: string) => new Date(`${iso}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function CouponCard({ coupon: c, status, best, applied, canApply, onApply, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const termsId = useId();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.code);
    } catch {
      const t = document.createElement("textarea"); // older browsers / insecure contexts
      t.value = c.code; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <li className={`coupon ${status.ok ? "" : "off"} ${best && status.ok ? "best" : ""} ${applied ? "applied" : ""}`}>
      {best && status.ok && <span className="ribbon">Best offer</span>}
      <div className="coupon-top">
        <span className="code">{c.code}</span>
        <button className="btn btn-small btn-ghost" onClick={copy} aria-label={`Copy code ${c.code}`}>
          {copied ? <CheckIcon width={16} height={16} /> : <CopyIcon width={16} height={16} />}{copied ? "Copied" : "Copy"}
        </button>
      </div>
      <h3>{c.title}</h3>
      <p className="muted">{c.description}</p>
      <p className="muted">Min order {formatINR(c.minOrder)} · Expires {prettyDate(c.expires)}</p>
      <p className={`reason ${status.ok ? "ok" : ""}`}>
        {status.ok ? `You save ${formatINR(status.discount)} on this bag` : status.reason}
      </p>
      <div>
        <button className="terms-btn" aria-expanded={open} aria-controls={termsId} onClick={() => setOpen((o) => !o)}>
          Terms <ChevronIcon />
        </button>
        {open && <ul className="terms" id={termsId}>{c.terms.map((t) => <li key={t}>{t}</li>)}</ul>}
      </div>
      <div className="coupon-actions">
        {applied ? (
          <>
            <span className="reason ok"><CheckIcon width={16} height={16} style={{ verticalAlign: "-3px" }} /> Applied</span>
            <button className="btn btn-small btn-ghost" onClick={onRemove}>Remove</button>
          </>
        ) : (
          <button className="btn btn-block" disabled={!status.ok || !canApply} onClick={onApply} aria-label={status.ok ? `Apply coupon ${c.code}` : undefined}>
            {status.ok ? "Apply coupon" : "Not available"}
          </button>
        )}
      </div>
    </li>
  );
}
