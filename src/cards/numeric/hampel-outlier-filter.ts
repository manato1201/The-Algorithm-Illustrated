import { $, Plot, f, range, series, sortAsc, type Card, type int, type float } from "../kit.ts";

function middle(a: float[]): float {
  const b: float[] = [];
  for (const v of a) b.push(v);
  sortAsc(b);
  return b[Math.floor(b.length / 2)];
}
function hampel(a: float[], h: int): float[] {
  const out: float[] = [];
  for (const v of a) out.push(v);
  const $bad: number[][] = [];
  for (let i = h; i < a.length - h; i++) {
    const w: float[] = [], off: float[] = [];
    for (let k = i - h; k <= i + h; k++) w.push(a[k]);
    const m = middle(w);
    for (const v of w) off.push(Math.abs(v - m));
    const width = 3 * 1.4826 * middle(off);
    if (Math.abs(a[i] - m) > width) {
      out[i] = m;
      const $q = $bad.push([i, a[i]]);
    }
    $(`真ん中は ${m}、許す幅は ±${f(width, 1)}。${Math.abs(a[i] - m) > width ? `${a[i]} は外れ値。${m} に置きかえる。` : `${a[i]} はそのまま残す。`}`, Plot("値(横は時間)", { line: { i: [series(a)], d: [series(out)], p: [[[i - h, m - width], [i + h, m - width]], [[i - h, m + width], [i + h, m + width]]] }, pt: { p: range(2 * h + 1).map((k) => [i - h + k, a[i - h + k]]), s: $bad } }));
  }
  return out;
}

export const card: Card = {
  id: "hampel-outlier-filter",
  name: "ハンペルフィルタ(外れ値の置きかえ)",
  category: "数値計算",
  sub: "信号処理",
  cost: "O(長さ × 窓 log 窓)",
  summary: "窓の真ん中の値と、そこからのずれの真ん中の値を使い、大きく外れた点だけを置きかえる。",
  about: [
    "平均と標準偏差で外れ値を探すと、外れ値そのものが両方を大きくして、自分を見えにくくしてしまう。1970 年代、統計学者のハンペルたちは、少しくらいの外れ値では動かない「真ん中の値」を使う方法を深めた。まともな点には手を付けないのが、中央値フィルタとの違い。",
  ],
  steps: [
    "窓の値の真ん中 m を出す",
    "|値 − m| の真ん中 × 1.4826 を、ふつうの揺れの幅とする",
    "幅の 3 倍より外れていたら、m に置きかえる",
  ],
  traits: [
    "1.4826 の意味: ふつうの揺れなら、標準偏差と同じ大きさになる",
    "長所: 外れ値が窓の半分未満なら、だまされない",
  ],
  legend: { i: "元の値", p: "窓の中", s: "外れ値", d: "置きかえた値" },
  input: () => [[10, 11, 10, 12, 45, 11, 12, 13, 12, 14, 13, 2, 14, 15, 14, 16, 15, 17], 2],
  main: hampel,
  check: (out: float[], a: float[]) => out[4] === 12 && out[11] === 14 && out.filter((v, i) => v !== a[i]).length === 2,
};
