import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function slow(a: int[], lo: int, hi: int): void {
  if (lo >= hi) return;
  const mid = Math.floor((lo + hi) / 2);
  slow(a, lo, mid);
  slow(a, mid + 1, hi);
  const flip = a[mid] > a[hi];
  if (flip) [a[mid], a[hi]] = [a[hi], a[mid]];
  $(`${lo}〜${hi} の最大を右端へ: ${flip ? `${a[hi]} に入れ替えた` : `${a[hi]} のまま`}。残りをもう一度整列する。`, Bars("配列", a, flip ? { s: [mid, hi] } : { c: mid, p: hi }));
  slow(a, lo, hi - 1);
}
function slowSort(a: int[]): int[] {
  const b = [...a];
  slow(b, 0, b.length - 1);
  $("ようやく整列した。", Bars("配列", b, { d: range(b.length) }));
  return b;
}

export const card: Card = {
  id: "slowsort",
  name: "スローソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "n の多項式より大きい",
  summary: "「わざと手間を増やす」ことを真面目に突き詰めた、教材としてのソート。",
  about: [
    "分割統治が仕事を減らすのとは逆に、「増やして降参する」方針で作られたソート。最大を求めるために半分ずつを丸ごと整列し、最大だけを右端に置いて、残りをもう一度最初から整列する。どこに無駄があるかを考える題材になる。",
  ],
  steps: [
    "左半分と右半分を、それぞれ整列する",
    "両方の右端を比べて、大きい方を全体の右端に置く",
    "最大を除いた残りを、もう一度はじめから整列する",
  ],
  traits: [
    "計算量: n^(log₂ n / 2) より速く増える。10 個でも遅い",
    "無駄の所: 半分ずつの整列の結果を、最大を知るためだけに使って捨てる",
    "学べること: 同じ「分ける」でも、結果を使い回さなければ速くならない",
  ],
  input: () => [[4, 2, 5, 1, 3]],
  main: slowSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
