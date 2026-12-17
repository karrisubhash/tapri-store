import { useState } from "react";
import { phoneError, pincodeError, requiredError } from "../lib/payment";
import type { Address } from "../state/types";

interface Props {
  addresses: Address[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAdd: (a: Address) => void;
}

type Draft = Omit<Address, "id">;
const blank: Draft = { label: "Home", name: "", phone: "", line1: "", city: "", state: "", pincode: "" };
const RULES: Record<keyof Omit<Draft, "label">, (v: string) => string | null> = {
  name: requiredError("your full name"), phone: phoneError, line1: requiredError("the flat, building and street"),
  city: requiredError("the city"), state: requiredError("the state"), pincode: pincodeError,
};
const LABELS: Record<keyof Omit<Draft, "label">, string> = { name: "Full name", phone: "Mobile number", line1: "Flat, building, street", city: "City", state: "State", pincode: "Pincode" };

export function AddressPicker({ addresses, selectedId, onSelect, onAdd }: Props) {
  const [mode, setMode] = useState<"view" | "choose" | "add">("view");
  const [draft, setDraft] = useState<Draft>(blank);
  const [touched, setTouched] = useState<Partial<Record<keyof Draft, boolean>>>({});
  const selected = addresses.find((a) => a.id === selectedId) ?? addresses[0];

  const errorOf = (k: keyof typeof RULES) => (touched[k] ? RULES[k](draft[k]) : null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const all = Object.fromEntries(Object.keys(RULES).map((k) => [k, true])) as typeof touched;
    setTouched(all);
    if ((Object.keys(RULES) as (keyof typeof RULES)[]).some((k) => RULES[k](draft[k]))) return;
    onAdd({ ...draft, id: `a${Date.now()}`, name: draft.name.trim(), line1: draft.line1.trim(), city: draft.city.trim(), state: draft.state.trim(), pincode: draft.pincode.trim(), phone: draft.phone.trim() });
    setDraft(blank); setTouched({}); setMode("view");
  };

  const text = (a: Address) => (
    <span className="address">
      <b><span className="tag">{a.label}</span>{a.name}</b>
      <span>{a.line1}, {a.city}, {a.state} {a.pincode}</span>
      <span>Mobile: {a.phone}</span>
    </span>
  );

  return (
    <div>
      {mode === "view" && selected && (
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
          {text(selected)}
          <button className="btn btn-small btn-ghost" onClick={() => setMode("choose")}>Change</button>
        </div>
      )}
      {mode === "choose" && (
        <>
          <div className="addr-list" role="radiogroup" aria-label="Saved addresses">
            {addresses.map((a) => (
              <label key={a.id} className={`addr-option ${a.id === selectedId ? "on" : ""}`}>
                <input type="radio" name="address" checked={a.id === selectedId} onChange={() => onSelect(a.id)} />
                {text(a)}
              </label>
            ))}
          </div>
          <div className="form-actions" style={{ marginTop: 12 }}>
            <button className="btn btn-small" onClick={() => setMode("view")}>Deliver here</button>
            <button className="btn btn-small btn-ghost" onClick={() => setMode("add")}>+ Add a new address</button>
          </div>
        </>
      )}
      {mode === "add" && (
        <form className="form-grid" onSubmit={submit} noValidate aria-label="Add a new address">
          {(Object.keys(RULES) as (keyof typeof RULES)[]).map((k) => (
            <div key={k} className={`field ${k === "line1" ? "wide" : ""}`}>
              <label htmlFor={`addr-${k}`}>{LABELS[k]}</label>
              <input id={`addr-${k}`} value={draft[k]} inputMode={k === "phone" || k === "pincode" ? "numeric" : undefined} maxLength={k === "phone" ? 10 : k === "pincode" ? 6 : 120}
                autoComplete="off" aria-invalid={errorOf(k) ? true : undefined} aria-describedby={errorOf(k) ? `addr-${k}-err` : undefined}
                onChange={(e) => setDraft({ ...draft, [k]: k === "phone" || k === "pincode" ? e.target.value.replace(/\D/g, "") : e.target.value })}
                onBlur={() => setTouched({ ...touched, [k]: true })} />
              {errorOf(k) && <span className="field-error" id={`addr-${k}-err`}>{errorOf(k)}</span>}
            </div>
          ))}
          <div className="field">
            <label htmlFor="addr-label">Save as</label>
            <select id="addr-label" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })}>
              <option>Home</option><option>Work</option><option>Other</option>
            </select>
          </div>
          <div className="form-actions">
            <button className="btn btn-small" type="submit">Save and deliver here</button>
            <button className="btn btn-small btn-ghost" type="button" onClick={() => { setMode("choose"); setTouched({}); }}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
