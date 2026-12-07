/* Vêtements illustrés (originaux), pour annoncer le futur dressing. */

export type TypeVetement = "chemise" | "robe" | "tshirt"

export function Vetement({ type, className }: { type: TypeVetement; className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden="true">
      <path d="M60 10 v8" stroke="var(--muted-foreground)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 18 C50 18 46 10 52 6 C58 2 66 6 64 12" stroke="var(--muted-foreground)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M22 34 L60 20 L98 34" stroke="var(--muted-foreground)" strokeWidth="3" fill="none" strokeLinecap="round" />
      {type === "chemise" && (
        <g>
          <path d="M34 30 L52 24 L60 34 L68 24 L86 30 L104 58 L92 66 L86 56 L86 126 L34 126 L34 56 L28 66 L16 58 Z" fill="var(--primary)" />
          <path d="M60 34 V126" stroke="var(--card)" strokeWidth="2" />
          {[50, 68, 86, 104].map((y) => (
            <circle key={y} cx="60" cy={y} r="2.2" fill="var(--card)" />
          ))}
          <path d="M52 24 L60 40 L68 24" fill="var(--mint)" />
          {/* Motif wax */}
          {[46, 74].map((x) =>
            [62, 84, 106].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="none" stroke="var(--rose)" strokeWidth="2.5" />)
          )}
        </g>
      )}
      {type === "robe" && (
        <g>
          <path d="M44 28 L54 24 C56 30 64 30 66 24 L76 28 L74 54 C90 80 98 104 104 128 L16 128 C22 104 30 80 46 54 Z" fill="var(--rose)" />
          <path d="M46 54 H74" stroke="var(--card)" strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${34 + i * 16} 128 Q${40 + i * 16} 100 ${48 + i * 8} 70`} stroke="var(--rose-soft)" strokeWidth="2" fill="none" />
          ))}
        </g>
      )}
      {type === "tshirt" && (
        <g>
          <path d="M36 30 C46 36 74 36 84 30 L106 50 L94 64 L86 58 L86 124 L34 124 L34 58 L26 64 L14 50 Z" fill="var(--mint)" />
          <path d="M48 32 C52 42 68 42 72 32" stroke="var(--card)" strokeWidth="3" fill="none" />
          <path d="M44 74 h32 M48 84 h24" stroke="var(--card)" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
