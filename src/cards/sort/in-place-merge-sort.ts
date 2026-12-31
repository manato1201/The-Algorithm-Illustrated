import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function flip(a: int[], lo: int, hi: int): void {
  let i = lo, j = hi - 1;
  while (i < j) {
    [a[i], a[j]] = [a[j], a[i]];
    i++;
    j--;
  }
}
function mergeHere(a: int[], lo: int, mid: int, hi: int): void {
  if (lo >= mid || mid >= hi) return;
  if (hi - lo === 2) {
    if (a[mid] < a[lo]) [a[lo], a[mid]] = [a[mid], a[lo]];
    return;
  }
  let cut1 = Math.floor((lo + mid) / 2), cut2 = mid;
  if (mid - lo >= hi - mid) {
    while (cut2 < hi && a[cut2] < a[cut1]) cut2++;
  } else {
    cut2 = Math.floor((mid + hi) / 2);
    cut1 = lo;
    while (cut1 < mid && a[cut1] <= a[cut2]) cut1++;
  }
  $(`${cut1}〜${mid - 1} と ${mid}〜${cut2 - 1} を入れ替えたい。`, Bars("配列", a, { c: range(a.length).filter((k) => k >= cut1 && k < mid), p: range(a.length).filter((k) => k >= mid && k < cut2) }));
  // 3 回の逆順で、2 つの区間を入れ替える
  flip(a, cut1, mid);
  flip(a, mid, cut2);
  flip(a, cut1, cut2);
  const at = cut1 + cut2 - mid;
  $(`回転した。境目の ${at} より左と右を、別々に混ぜる。`, Bars("配列", a, { s: range(a.length).filter((k) => k >= cut1 && k < cut2) }));
  mergeHere(a, lo, cut1, at);
  mergeHere(a, at, cut2, hi);
}
function sortHere(a: int[], lo: int, hi: int): void {
  if (hi - lo < 2) return;
  const mid = Math.floor((lo + hi) / 2);
  sortHere(a, lo, mid);
  sortHere(a, mid, hi);
  mergeHere(a, lo, mid, hi);
  $(`${lo}〜${hi - 1} が整列した。`, Bars("配列", a, { d: range(a.length).filter((k) => k >= lo && k < hi) }));
}
function inPlaceMergeSort(a: int[]): int[] {
  const b = [...a];
  sortHere(b, 0, b.length);
  return b;
}

export const card: Card = {
  id: "in-place-merge-sort",
  name: "その場マージソート(回転)",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log² n)",
  summary: "別の配列を使わず、区間の回転だけで混ぜるマージソート。",
  about: [
    "マージソートの弱点は、混ぜるためにもう 1 本の配列が要ること。左の列の後半と右の列の前半を「回転」で入れ替えると、混ぜる問題が半分の大きさの 2 つに分かれる。C++ の inplace_merge が、メモリの足りないときに使う方法。",
  ],
  steps: [
    "左の列の真ん中の値を選び、右の列の中での位置を二分探索する",
    "その間の 2 つの区間を、回転で入れ替える",
    "真ん中の値の左と右で、同じことを繰り返す",
  ],
  traits: [
    "回転: 「前を逆順・後ろを逆順・全体を逆順」の 3 回でできる",
    "計算量: 混ぜるのが O(n log n)、全体で O(n log² n)",
    "安定性: 等しい値の扱いをそろえれば安定",
  ],
  input: () => [[4, 7, 1, 8, 3, 6, 2, 5]],
  main: inPlaceMergeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
