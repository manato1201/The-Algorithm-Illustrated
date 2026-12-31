import { $, Bars, Cells, INF, eq, range, sorted, type Card, type int } from "../kit.ts";

function sort3(a: int[], lo: int, hi: int): void {
  if (hi - lo < 2) return;
  const third = Math.max(1, Math.floor((hi - lo) / 3)), m1 = lo + third, m2 = Math.min(m1 + third, hi);
  sort3(a, lo, m1);
  sort3(a, m1, m2);
  sort3(a, m2, hi);
  const out: int[] = [];
  let i = lo, j = m1, k = m2;
  while (out.length < hi - lo) {
    // 3 本の先頭のうち、いちばん小さいもの
    let best = INF;
    if (i < m1) best = Math.min(best, a[i]);
    if (j < m2) best = Math.min(best, a[j]);
    if (k < hi) best = Math.min(best, a[k]);
    $(`先頭を比べて ${best} を取る。`, Bars("配列", a, { c: [i < m1 ? i : -1, j < m2 ? j : -1, k < hi ? k : -1] }), Cells("混ぜた列", [...out, best], { s: out.length }));
    out.push(best);
    if (i < m1 && a[i] === best) i++;
    else if (j < m2 && a[j] === best) j++;
    else k++;
  }
  for (let t = 0; t < out.length; t++) a[lo + t] = out[t];
  $(`${lo}〜${hi - 1} が整列した。`, Bars("配列", a, { d: range(a.length).filter((t) => t >= lo && t < hi) }));
}
function threeWayMergeSort(a: int[]): int[] {
  const b = [...a];
  sort3(b, 0, b.length);
  return b;
}

export const card: Card = {
  id: "three-way-merge-sort",
  name: "3 分割マージソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n)",
  summary: "3 つに分けて整列し、3 本の先頭を比べながら混ぜるマージソート。",
  about: [
    "2 つでなく 3 つに分けると、段の数が log₂ n から log₃ n に減る。そのぶん 1 回の選び方で比べる数が増えるので、比較の総数はほとんど変わらない。読み書きが高くつく外部記憶では、段が減ることが効く。",
  ],
  steps: [
    "範囲を 3 等分する",
    "それぞれを同じ方法で整列する",
    "3 本の先頭のうち、最も小さいものを取り続ける",
  ],
  traits: [
    "計算量: O(n log₃ n) 段。比較の回数まで含めると 2 分割とほぼ同じ",
    "向く場面: データを動かす手間が、比べる手間より大きいとき",
    "一般化: k 本に増やすと、先頭の最小を選ぶのにヒープや勝ち抜き戦の木を使う",
  ],
  input: () => [[7, 2, 9, 4, 1, 8, 6, 3, 5]],
  main: threeWayMergeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
