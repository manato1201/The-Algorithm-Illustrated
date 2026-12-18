// サイトのマーク(正方形のマス 4×4 で組んだソートの階段。強調の 1 列(琥珀)が一番高い)。icon.svg と同じ図形を、ImageResponse(apple-icon・PWA・OGP)でも使う。
// 図形を変えるときは icon.svg も同じにする(DESIGN.md「アイコン」)。

export const MARK_COLORS = { tile: "#06070a", ink: "#edf0f5", accent: "#ffa733" } as const;

/** マスの位置(x, y)。ink が通常の列、accent が強調の列。 */
const INK = [
  [6.5, 21.5],
  [6.5, 16.5],
  [12, 21.5],
  [12, 16.5],
  [12, 11.5],
  [23, 21.5],
  [23, 16.5],
] as const;
const ACCENT = [
  [17.5, 21.5],
  [17.5, 16.5],
  [17.5, 11.5],
  [17.5, 6.5],
] as const;

/**
 * 32x32 の格子で描いたマーク。`rx` はタイルの角丸。
 * `inset` は、全面を塗るアイコン(iOS・maskable)で、マークを内側へ縮める割合(0〜0.3)。
 */
export function MarkSvg({
  size,
  rx = 7,
  inset = 0,
  colors = MARK_COLORS,
}: {
  size: number;
  rx?: number;
  inset?: number;
  colors?: { tile: string; ink: string; accent: string };
}) {
  const s = 1 - inset * 2;
  const t = 16 * (1 - s);
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx={rx} fill={colors.tile} />
      <g transform={`translate(${t} ${t}) scale(${s})`}>
        {INK.map(([x, y]) => (
          <rect key={`i${x}-${y}`} x={x} y={y} width="4" height="4" fill={colors.ink} />
        ))}
        {ACCENT.map(([x, y]) => (
          <rect key={`a${x}-${y}`} x={x} y={y} width="4" height="4" fill={colors.accent} />
        ))}
      </g>
    </svg>
  );
}
