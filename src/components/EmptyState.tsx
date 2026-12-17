import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden focusable="false">
        <circle cx="60" cy="62" r="48" fill="#ffb703" opacity=".35" />
        <path d="M30 46h50v32a18 18 0 0 1-18 18H48a18 18 0 0 1-18-18z" fill="#fff4dc" stroke="#141414" strokeWidth="4" strokeLinejoin="round" />
        <path d="M80 56q18 0 18 14t-18 14" fill="none" stroke="#141414" strokeWidth="4" strokeLinecap="round" />
        <path d="M44 38q-5-8 0-14M60 38q-5-8 0-14" fill="none" stroke="#141414" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 7" />
        <path d="M46 70h20" stroke="#141414" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
