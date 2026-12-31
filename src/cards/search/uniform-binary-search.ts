import { $, Cells, type Card, type int } from "../kit.ts";

function uniformSearch(a: int[], x: int): int {
  const delta: int[] = [];
  let half = 1;
  while (half <= a.length) {
    delta.push(Math.floor((a.length + half) / (2 * half)));
    half *= 2;
  }
  delta.push(0);
  $("動く幅の表を、先に作っておく。", Cells("配列", a), Cells("動く幅", delta));
  let i = delta[0] - 1, d = 0;
  while (true) {
    $(`${i} 番の ${a[i]} と ${x} を比べる。`, Cells("配列", a, { c: i, p: [i - delta[d + 1], i + delta[d + 1]].filter((k) => k < a.length && k !== i) }), Cells("動く幅", delta, { c: d }));
    if (a[i] === x) {
      $(`${i} 番で見つけた。`, Cells("配列", a, { d: i }));
      return i;
    }
    if (delta[d] === 0) return -1;
    d++;
    i += a[i] < x ? delta[d] : -delta[d];
  }
  return -1;
}

export const card: Card = {
  id: "uniform-binary-search",
  name: "一様二分探索",
  category: "探索",
  sub: "配列探索",
  cost: "O(log n)",
  summary: "範囲の両端を持たず、次に動く幅だけを表にしておく二分探索。",
  about: [
    "ふつうの二分探索は、左端・右端・真ん中の 3 つを更新する。クヌースが紹介したこの形は、位置を 1 つだけ持ち、決まった幅の表に従って左右に動く。割り算がいらず、分岐も減るので、回路や古い計算機に向く。",
  ],
  steps: [
    "n に対する動きの幅を、先に表にしておく(およそ n/2, n/4, …)",
    "表の最初の幅から位置を決める",
    "小さければ右へ、大きければ左へ、次の幅だけ動く",
    "幅が 0 になったら、見つからない",
  ],
  traits: [
    "計算量: 比較は ⌊log₂ n⌋ + 1 回以内",
    "良い所: 持つ数は位置 1 つだけ。幅の表は同じ n なら使い回せる",
    "注意: 動きの幅は、切り上げで作る",
  ],
  legend: { c: "いま比べる位置", p: "次の幅で動ける所", d: "見つけた" },
  input: () => [[3, 8, 15, 21, 27, 34, 40, 48, 55, 61, 70, 77, 82], 34],
  main: uniformSearch,
  check: (out: int, a: int[], x: int) => out === a.indexOf(x),
};
