import { useEffect } from "react";
import { useStore } from "../state/store";
import { XIcon } from "./Icons";

export function Toast() {
  const { state, dispatch } = useStore();
  const t = state.toast;
  useEffect(() => {
    if (!t) return;
    const id = window.setTimeout(() => dispatch({ type: "DISMISS_TOAST" }), t.canUndo ? 7000 : 4200);
    return () => window.clearTimeout(id);
  }, [t, dispatch]);
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {t && (
        <div key={t.id} className={`toast ${t.tone}`}>
          <span>{t.text}</span>
          {t.canUndo && state.undo && <button className="toast-undo" onClick={() => dispatch({ type: "UNDO_REMOVE" })}>Undo</button>}
          <button className="icon-btn" aria-label="Dismiss message" onClick={() => dispatch({ type: "DISMISS_TOAST" })}><XIcon width={18} height={18} /></button>
        </div>
      )}
    </div>
  );
}
