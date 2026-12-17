import type { ReactNode } from "react";
import type { ArtKind, Product } from "../data/products";

const INK = "#141414";

// Pick readable text colour for a given fill (simple luminance check).
function onColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.55 ? INK : "#fff4dc";
}

/** Outline of each product (viewBox 0 0 120 120). The same paths are drawn twice: once in ink as a hard shadow, once in colour. */
const BODY: Record<ArtKind, string[]> = {
  tee: ["M38 20 L52 14 Q60 26 68 14 L82 20 L106 42 L92 56 L84 49 L84 104 L36 104 L36 49 L28 56 L14 42 Z"],
  hoodie: ["M40 32 L52 26 Q60 34 68 26 L80 32 L108 62 L94 76 L86 68 L86 106 L34 106 L34 68 L26 76 L12 62 Z", "M44 30 Q60 4 76 30 Q60 44 44 30 Z"],
  jacket: ["M40 22 L54 16 L60 24 L66 16 L80 22 L108 52 L100 100 L88 96 L86 62 L86 106 L34 106 L32 62 L32 96 L20 100 L12 52 Z"],
  shorts: ["M24 22 H96 L106 94 H68 L60 58 L52 94 H14 Z"],
  cap: ["M16 76 Q16 28 62 28 Q106 28 106 76 Z", "M72 72 Q114 66 114 82 Q114 90 100 90 L58 86 Z"],
  beanie: ["M24 76 Q24 30 60 30 Q96 30 96 76 Z", "M18 70 H102 Q106 70 106 74 V92 Q106 96 102 96 H18 Q14 96 14 92 V74 Q14 70 18 70 Z", "M60 28 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0"],
  tote: ["M24 44 H96 L102 108 H18 Z"],
  backpack: ["M30 30 Q30 18 42 18 H78 Q90 18 90 30 V94 Q90 108 76 108 H44 Q30 108 30 94 Z"],
  sneaker: ["M10 80 L10 56 Q36 56 42 38 L54 46 Q62 58 84 60 Q110 62 112 82 L112 90 L10 90 Z", "M8 88 H114 V98 Q114 104 108 104 H14 Q8 104 8 98 Z"],
  socks: ["M40 12 H74 V58 L98 72 Q110 82 100 96 L82 104 Q66 106 58 92 L40 74 Z"],
  mug: ["M30 38 H86 L80 102 Q79 108 72 108 H44 Q37 108 36 102 Z", "M86 50 Q106 50 106 68 Q106 86 82 86"],
  shades: ["M12 46 H54 V68 Q54 76 46 76 H20 Q12 76 12 68 Z", "M66 46 H108 V68 Q108 76 100 76 H74 Q66 76 66 68 Z"],
  watch: ["M46 8 H74 V38 H46 Z", "M46 82 H74 V112 H46 Z", "M60 60 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0"],
  keychain: ["M42 46 H78 Q86 46 86 54 V98 Q86 106 78 106 H42 Q34 106 34 98 V54 Q34 46 42 46 Z"],
};

function details(kind: ArtKind, accent: string, print: string | undefined, ink: string): ReactNode {
  const stroke = { stroke: ink, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const label = (x: number, y: number, size = 10, rotate = 0) => {
    if (!print) return null;
    const words = print.split(" ");
    const lines = words.length > 1 && print.length > 8 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [print];
    return (
      <text x={x} y={y - (lines.length - 1) * (size / 2 + 1)} textAnchor="middle" fontFamily="Bricolage Grotesque, system-ui, sans-serif" fontWeight={800} fontSize={size} fill={ink} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
        {lines.map((l, i) => <tspan key={i} x={x} dy={i === 0 ? 0 : size + 2}>{l}</tspan>)}
      </text>
    );
  };
  switch (kind) {
    case "tee": return <><path d="M50 15 Q60 30 70 15" {...stroke} />{label(60, 74, 11)}</>;
    case "hoodie": return <><path d="M54 40 V58 M66 40 V58" {...stroke} /><path d="M44 88 H76 L80 102 H40 Z" {...stroke} />{label(60, 76, 9)}</>;
    case "jacket": return <><path d="M60 24 V106" {...stroke} /><path d="M40 82 H52 M68 82 H80" {...stroke} /><path d="M32 62 L12 52 M86 62 L108 52" {...stroke} /></>;
    case "shorts": return <><path d="M24 34 H96" {...stroke} /><path d="M54 34 V48 M66 34 V48" {...stroke} /><path d="M30 60 L38 76" {...stroke} /></>;
    case "cap": return <><circle cx="62" cy="28" r="4" fill={ink} /><path d="M62 28 Q46 50 48 76" {...stroke} />{label(36, 62, 10, -8)}</>;
    case "beanie": return <><path d="M32 70 V96 M44 70 V96 M56 70 V96 M68 70 V96 M80 70 V96 M92 70 V96" {...stroke} strokeWidth={2} /></>;
    case "tote": return <><path d="M42 44 Q42 12 60 12 Q78 12 78 44" {...stroke} strokeWidth={5} />{label(60, 84, 11)}</>;
    case "backpack": return <><path d="M48 18 Q48 8 60 8 Q72 8 72 18" {...stroke} strokeWidth={4} /><rect x="40" y="66" width="40" height="30" rx="8" {...stroke} /><path d="M40 52 H80" {...stroke} /></>;
    case "sneaker": return <><path d="M44 44 L52 38 M52 52 L60 44 M62 58 L70 52" {...stroke} /><path d="M10 80 H112" {...stroke} /></>;
    case "socks": return <><path d="M40 28 H74 M40 36 H74" {...stroke} /><path d="M60 50 L66 56" {...stroke} /></>;
    case "mug": return <><path d="M44 30 Q38 22 44 14 M58 30 Q52 22 58 12 M72 30 Q66 22 72 14" {...stroke} /><path d="M32 52 H85" {...stroke} /></>;
    case "shades": return <><path d="M54 54 Q60 46 66 54" {...stroke} /><path d="M12 52 L4 44 M108 52 L116 44" {...stroke} /><path d="M20 54 L28 54 M74 54 L82 54" stroke="#fff4dc" strokeWidth={3} strokeLinecap="round" /></>;
    case "watch": return <><circle cx="60" cy="60" r="22" fill="#fff4dc" stroke={ink} strokeWidth={3} /><path d="M60 60 V44 M60 60 L72 66" {...stroke} /><circle cx="60" cy="60" r="2.5" fill={ink} /><rect x="90" y="56" width="6" height="8" rx="2" fill={ink} /></>;
    case "keychain": return <><circle cx="60" cy="26" r="14" {...stroke} strokeWidth={4} /><circle cx="60" cy="58" r="4" fill={ink} />{label(60, 86, 10)}</>;
    default: return accent ? null : null;
  }
}

export function ProductArt({ product, size = "card" }: { product: Pick<Product, "name" | "art" | "bg" | "accent" | "print" | "id">; size?: "card" | "thumb" }) {
  const { art, bg, accent, print } = product;
  const textInk = onColor(accent);
  const seed = Number(product.id.slice(1)) || 1;
  // Fill rules: garments use the accent colour. Shades/watch/mug/etc. need a few overrides so they read as objects.
  const fillFor = (i: number): string => {
    if (art === "shades") return INK;
    if (art === "watch") return i === 2 ? accent : "#a0522d";
    if (art === "beanie") return i === 1 ? accent : i === 2 ? "#fff4dc" : bg === "#c8b6ff" ? "#ff9ecb" : "#ffb703";
    if (art === "hoodie" && i === 1) return accent;
    if (art === "mug" && i === 1) return "none";
    if (art === "sneaker" && i === 1) return "#fff4dc";
    if (art === "cap" && i === 1) return INK;
    if (art === "backpack") return accent;
    return accent;
  };
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={`${product.name}, illustration`} className={`art art-${size}`} preserveAspectRatio="xMidYMid slice">
      <rect width="120" height="120" fill={bg} />
      <circle cx={60 + ((seed * 7) % 20) - 10} cy="60" r="50" fill="#fff4dc" opacity="0.38" />
      <g stroke={INK} strokeWidth="0" fill={INK} opacity="0.13">
        <circle cx="12" cy="14" r="2" /><circle cx="22" cy="14" r="2" /><circle cx="32" cy="14" r="2" />
        <circle cx="12" cy="24" r="2" /><circle cx="22" cy="24" r="2" /><circle cx="32" cy="24" r="2" />
      </g>
      <path d={`M104 ${12 + (seed % 3) * 4} v10 M99 ${17 + (seed % 3) * 4} h10`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(4 4)" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round">
        {BODY[art].map((d, i) => <path key={i} d={d} fill={art === "mug" && i === 1 ? "none" : INK} />)}
      </g>
      <g strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="3">
        {BODY[art].map((d, i) => <path key={i} d={d} fill={fillFor(i)} />)}
        <g style={{ color: textInk }}>{details(art, accent, print, textInk)}</g>
      </g>
    </svg>
  );
}
