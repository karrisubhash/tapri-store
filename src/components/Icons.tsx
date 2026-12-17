import type { SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  viewBox: "0 0 24 24", width: 22, height: 22, fill: "none", stroke: "currentColor",
  strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: false,
};
type P = SVGProps<SVGSVGElement>;

export const BagIcon = (p: P) => <svg {...base} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>;
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => <svg {...base} {...p} fill={filled ? "currentColor" : "none"}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>;
export const SearchIcon = (p: P) => <svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>;
export const CheckIcon = (p: P) => <svg {...base} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
export const XIcon = (p: P) => <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const PlusIcon = (p: P) => <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>;
export const MinusIcon = (p: P) => <svg {...base} {...p}><path d="M5 12h14" /></svg>;
export const CopyIcon = (p: P) => <svg {...base} {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>;
export const ChevronIcon = (p: P) => <svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>;
export const ArrowLeftIcon = (p: P) => <svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>;
export const TagIcon = (p: P) => <svg {...base} {...p}><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="8.5" r="1.2" /></svg>;
export const LockIcon = (p: P) => <svg {...base} {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
export const TrashIcon = (p: P) => <svg {...base} {...p}><path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13" /></svg>;

export function Kulhad({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden focusable="false">
      <rect width="100" height="100" rx="20" fill="#ffb703" stroke="#141414" strokeWidth="6" />
      <path d="M24 38h46v26a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16z" fill="#fff4dc" stroke="#141414" strokeWidth="6" strokeLinejoin="round" />
      <path d="M70 46q16 0 16 12t-16 12" fill="none" stroke="#141414" strokeWidth="6" strokeLinecap="round" />
      <path d="M38 28q-4-6 0-12M52 28q-4-6 0-12" fill="none" stroke="#141414" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
