import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function sortRange(a: int[], lo: int, hi: int): void {
  if (lo >= hi) return;
  const pivot = a[lo];
  let lt = lo, i = lo, gt = hi;
  while (i <= gt) {
    $(`基準は ${pivot}。${a[i]} は${a[i] < pivot ? "小さいので左へ" : a[i] > pivot ? "大きいので右へ" : "等しいので真ん中"}。`, Bars("配列", a, { p: range(a.length).filter((k) => k >= lt && k < i), c: i }, { 左の境: lt, 右の境: gt }));
    if (a[i] < pivot) {
      [a[lt], a[i]] = [a[i], a[lt]];
      lt++;
      i++;
    } else if (a[i] > pivot) {
      [a[i], a[gt]] = [a[gt], a[i]];
      gt--;
    } else i++;
  }
  $(`${pivot} は ${lt}〜${gt} に固まり、もう動かない。`, Bars("配列", a, { d: range(a.length).filter((k) => k >= lt && k <= gt) }));
  sortRange(a, lo, lt - 1);
  sortRange(a, gt + 1, hi);
}
function quickSort3(a: int[]): int[] {
  const b = [...a];
  sortRange(b, 0, b.length - 1);
  $("すべての範囲が済んだ。", Bars("配列", b, { d: range(b.length) }));
  return b;
}

export const card: Card = {
  id: "three-way-quicksort",
  name: "3 分割クイックソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "平均 O(n log n)・同じ値が多いと O(n)",
  summary: "基準より小さい・等しい・大きいの 3 つに分けるクイックソート。",
  about: [
    "同じ値が多い入力では、ふつうのクイックソートは等しい値を何度も分け直して遅くなる。等しい値を真ん中に集めて、以後は触らないようにするのがこの方法。ダイクストラの「オランダ国旗」の分け方を使う。",
  ],
  steps: [
    "範囲の先頭を基準にする",
    "i の値が基準より小さければ左の境目へ、大きければ右の境目へ入れ替える。等しければ進む",
    "等しい値は真ん中に固まり、そのまま位置が決まる",
    "左と右だけを同じように分ける",
  ],
  traits: [
    "計算量: 値の種類が k なら O(nk) 以下。種類が少ないほど速い",
    "ふつうの分け方との差: 違う値ばかりなら、入れ替えが少し多くなる",
    "実例: C の qsort の改良版(Bentley と McIlroy)が、この考え方を使った",
  ],
  input: () => [[4, 9, 4, 2, 7, 4, 1, 9, 4]],
  main: quickSort3,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
