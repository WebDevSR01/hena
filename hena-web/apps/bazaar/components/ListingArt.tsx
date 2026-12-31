import type { ArtKey } from "@/lib/types";

/**
 * Stand-in artwork.
 *
 * The design baseline is explicit that rights for the production photography
 * were never confirmed, so no photograph is used anywhere in this build. These
 * geometric motifs sit in the brand palette and read as intentional rather than
 * as a missing image. They are replaced by seller-uploaded photography once the
 * file service exists; `ListingImage.url` is already in the contract for it.
 */

const paper = "var(--hena-sand-100)";
const ink = "var(--hena-ink-900)";
const sand = "var(--hena-sand-500)";
const teal = "var(--hena-teal-600)";
const clay = "var(--hena-clay-500)";
const gold = "var(--hena-gold-500)";

const motifs: Record<ArtKey, React.ReactNode> = {
  cup: (
    <>
      <path d="M58 46 Q100 40 142 44 L140 92 Q134 126 100 125 Q66 124 60 92 Z" fill={teal} />
      <path d="M58 46 Q100 40 142 44 L142 52 Q100 47 58 54 Z" fill={ink} />
      <path d="M142 60 q22 2 22 18 t-22 18" fill="none" stroke={teal} strokeWidth="6" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${70 + i * 11} 58 L${67 + i * 11} 112`} stroke={paper} strokeWidth="2" opacity=".5" />
      ))}
    </>
  ),
  runner: (
    <g transform="rotate(-16 100 83)">
      <rect x="64" y="10" width="72" height="146" fill={paper} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={68 + i * 5.6} y="10" width="2.4" height="146" fill={ink} opacity=".75" />
      ))}
      <rect x="64" y="10" width="72" height="4" fill={sand} />
      <rect x="64" y="152" width="72" height="4" fill={sand} />
    </g>
  ),
  vase: (
    <>
      <path d="M76 16 L124 16 L117 44 L150 88 L128 136 Q100 146 72 136 L50 88 L83 44 Z" fill={clay} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x="52" y={52 + i * 11} width="96" height="2" fill={ink} opacity=".35" />
      ))}
    </>
  ),
  print: (
    <g transform="rotate(-8 100 83)">
      <rect x="48" y="24" width="104" height="104" fill={sand} />
      <rect x="56" y="32" width="88" height="88" fill={paper} />
      {[36, 27, 18].map((r, i) => (
        <path
          key={r}
          d={`M${100 - r} 118 L${100 - r} 76 A${r} ${r} 0 0 1 ${100 + r} 76 L${100 + r} 118`}
          fill="none"
          stroke={i % 2 ? gold : teal}
          strokeWidth="7"
        />
      ))}
    </g>
  ),
  lamp: (
    <>
      <path d="M62 34 L138 34 L152 86 L48 86 Z" fill={gold} />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${66 + i * 12} 34 L${56 + i * 14} 86`} stroke={ink} strokeWidth="1.5" opacity=".4" />
      ))}
      <rect x="96" y="86" width="8" height="44" fill={ink} />
      <ellipse cx="100" cy="136" rx="34" ry="8" fill={sand} />
    </>
  ),
  bowl: (
    <>
      <path d="M38 72 Q100 60 162 72 Q156 126 100 130 Q44 126 38 72 Z" fill={sand} />
      <path d="M38 72 Q100 60 162 72 Q100 86 38 72 Z" fill={ink} opacity=".8" />
      <path d="M58 86 Q100 96 142 86" fill="none" stroke={paper} strokeWidth="2" opacity=".6" />
    </>
  ),
  book: (
    <>
      <rect x="54" y="26" width="92" height="118" fill={paper} />
      <rect x="54" y="26" width="14" height="118" fill={ink} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx="61" cy={38 + i * 13} r="2.4" fill={paper} />
      ))}
      <rect x="80" y="58" width="48" height="3" fill={teal} />
      <rect x="80" y="70" width="34" height="3" fill={sand} />
    </>
  ),
  loom: (
    <>
      <rect x="46" y="30" width="108" height="106" fill="#2f4a6b" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={`w${i}`} x={50 + i * 12} y="30" width="5" height="106" fill={paper} opacity=".22" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={`h${i}`} x="46" y={36 + i * 13} width="108" height="4" fill={paper} opacity=".3" />
      ))}
      <rect x="46" y="30" width="108" height="6" fill={sand} />
    </>
  ),
};

export function ListingArt({ art, title }: { art: ArtKey; title?: string }) {
  return (
    <svg
      viewBox="0 0 200 166"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      {motifs[art]}
    </svg>
  );
}
