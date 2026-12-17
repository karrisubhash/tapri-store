import { useState } from "react";
import {
  ALL_BANKS, BRAND_LABEL, COD_LIMIT, POPULAR_BANKS, UPI_APPS, detectBrand, digitsOnly, draftErrors,
  formatCardNumber, formatExpiry, isCodAllowed, type MethodId, type PaymentDraft,
} from "../lib/payment";
import { formatINR } from "../lib/money";

interface Props {
  draft: PaymentDraft;
  payable: number;
  onChange: (d: PaymentDraft) => void;
}

const METHODS: { id: MethodId; title: string; hint: string }[] = [
  { id: "upi", title: "UPI", hint: "Google Pay, PhonePe, Paytm" },
  { id: "card", title: "Card", hint: "Visa, Mastercard, RuPay" },
  { id: "netbanking", title: "Net banking", hint: "All major banks" },
  { id: "cod", title: "Cash on delivery", hint: `Orders under ${formatINR(COD_LIMIT)}` },
];

function Err({ id, text }: { id: string; text?: string | null }) {
  return text ? <span className="field-error" id={id}>{text}</span> : null;
}

export function PaymentForm({ draft, payable, onChange }: Props) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));
  const set = (patch: Partial<PaymentDraft>) => onChange({ ...draft, ...patch });
  const errors = draftErrors(draft, payable);
  const show = (k: keyof typeof errors) => (touched[k] ? errors[k] : undefined);
  const codOk = isCodAllowed(payable);
  const brand = detectBrand(draft.cardNumber);

  return (
    <div>
      <div className="notice" style={{ marginBottom: 14 }}>Demo only. Nothing is charged and nothing is saved. Please do not type a real card number.</div>
      <div className="methods" role="radiogroup" aria-label="Payment method">
        {METHODS.map((m) => {
          const disabled = m.id === "cod" && !codOk;
          return (
            <label className="method" key={m.id}>
              <input type="radio" name="method" value={m.id} checked={draft.method === m.id} disabled={disabled} onChange={() => set({ method: m.id })} />
              <span>{m.title}<small>{disabled ? `Not for orders of ${formatINR(COD_LIMIT)}+` : m.hint}</small></span>
            </label>
          );
        })}
      </div>

      {draft.method === "upi" && (
        <div className="pay-form">
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field-hint" style={{ marginBottom: 8, fontWeight: 700 }}>Pay with an app</legend>
            <div className="upi-apps">
              {UPI_APPS.map((a) => (
                <label className="pill-radio" key={a}>
                  <input type="radio" name="upiapp" checked={draft.upiApp === a && !draft.upiId} onChange={() => set({ upiApp: a, upiId: "" })} />
                  <span>{a}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="or">or</p>
          <div className="field">
            <label htmlFor="upi-id">Enter your UPI ID</label>
            <input id="upi-id" value={draft.upiId} placeholder="name@okaxis" autoComplete="off" autoCapitalize="none" spellCheck={false}
              onChange={(e) => set({ upiId: e.target.value, upiApp: e.target.value ? "" : draft.upiApp })} onBlur={() => touch("upi")}
              aria-invalid={show("upi") ? true : undefined} aria-describedby="upi-hint upi-err" />
            <span className="field-hint" id="upi-hint">Try <code>fail@upi</code> to see a failed payment and the retry.</span>
            <Err id="upi-err" text={draft.upiId ? show("upi") : null} />
          </div>
        </div>
      )}

      {draft.method === "card" && (
        <div className="pay-form">
          <div className="field">
            <label htmlFor="cc-number">Card number {brand && <span className="brand-tag">{BRAND_LABEL[brand]}</span>}</label>
            <input id="cc-number" value={draft.cardNumber} inputMode="numeric" autoComplete="off" placeholder="1234 5678 9012 3456" maxLength={19}
              onChange={(e) => set({ cardNumber: formatCardNumber(e.target.value) })} onBlur={() => touch("cardNumber")}
              aria-invalid={show("cardNumber") ? true : undefined} aria-describedby="cc-number-err cc-hint" />
            <span className="field-hint" id="cc-hint">Demo card: 4111 1111 1111 1111, any future date, any 3 digits.</span>
            <Err id="cc-number-err" text={show("cardNumber")} />
          </div>
          <div className="row2">
            <div className="field">
              <label htmlFor="cc-exp">Expiry (MM/YY)</label>
              <input id="cc-exp" value={draft.expiry} inputMode="numeric" autoComplete="off" placeholder="MM/YY" maxLength={5}
                onChange={(e) => set({ expiry: formatExpiry(e.target.value) })} onBlur={() => touch("expiry")}
                aria-invalid={show("expiry") ? true : undefined} aria-describedby="cc-exp-err" />
              <Err id="cc-exp-err" text={show("expiry")} />
            </div>
            <div className="field">
              <label htmlFor="cc-cvv">CVV</label>
              <input id="cc-cvv" value={draft.cvv} inputMode="numeric" type="password" autoComplete="off" placeholder="123" maxLength={3}
                onChange={(e) => set({ cvv: digitsOnly(e.target.value).slice(0, 3) })} onBlur={() => touch("cvv")}
                aria-invalid={show("cvv") ? true : undefined} aria-describedby="cc-cvv-err" />
              <Err id="cc-cvv-err" text={show("cvv")} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="cc-name">Name on card</label>
            <input id="cc-name" value={draft.cardName} autoComplete="off" placeholder="As printed on the card"
              onChange={(e) => set({ cardName: e.target.value })} onBlur={() => touch("cardName")}
              aria-invalid={show("cardName") ? true : undefined} aria-describedby="cc-name-err" />
            <Err id="cc-name-err" text={show("cardName")} />
          </div>
        </div>
      )}

      {draft.method === "netbanking" && (
        <div className="pay-form">
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field-hint" style={{ marginBottom: 8, fontWeight: 700 }}>Popular banks</legend>
            <div className="bank-grid">
              {POPULAR_BANKS.map((b) => (
                <label className="pill-radio" key={b}>
                  <input type="radio" name="bank" checked={draft.bank === b} onChange={() => set({ bank: b })} />
                  <span>{b}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="bank-all">Or choose from all banks</label>
            <select id="bank-all" value={draft.bank} onChange={(e) => set({ bank: e.target.value })} onBlur={() => touch("bank")} aria-invalid={show("bank") ? true : undefined} aria-describedby="bank-err">
              <option value="">Select your bank</option>
              {ALL_BANKS.map((b) => <option key={b}>{b}</option>)}
            </select>
            <Err id="bank-err" text={show("bank")} />
          </div>
        </div>
      )}

      {draft.method === "cod" && (
        <div className="pay-form">
          <p className="notice">Pay {formatINR(payable)} in cash when your order arrives. Keep the exact amount handy if you can.</p>
        </div>
      )}
    </div>
  );
}
