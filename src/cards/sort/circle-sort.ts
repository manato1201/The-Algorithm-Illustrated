import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function circlePass(a: int[], lo: int, hi: int): int {
  if (lo >= hi) return 0;
  let swaps = 0, i = lo, j = hi;
  while (i < j) {
    const flip = a[i] > a[j];
    if (flip) {
      [a[i], a[j]] = [a[j], a[i]];
      swaps++;
    }
    $(`${lo}〜${hi} の範囲で、両端の組 ${i} と ${j}: ${flip ? "逆順なので入れ替えた" : "このまま"}。`, Bars("配列", a, flip ? { s: [i, j] } : { c: [i, j] }));
    i++;
    j--;
  }
  const mid = Math.floor((lo + hi) / 2);
  swaps += circlePass(a, lo, mid);
  swaps += circlePass(a, mid + 1, hi);
  return swaps;
}
function circleSort(a: int[]): int[] {
  $("両端どうしを、内側へ向かって比べていく。", Bars("配列", a));
  while (circlePass(a, 0, a.length - 1) > 0) $("入れ替えがあったので、もう 1 周する。", Bars("配列", a));
  $("1 回も入れ替えなかったので、整列済み。", Bars("配列", a, { d: range(a.length) }));
  return a;
}

export const card: Card = {
  id: "circle-sort",
  name: "サークルソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n log n)(平均)",
  summary: "両端どうしを内側へ向かって比べ、半分に分けて同じことを繰り返すソート。",
  about: [
    "配列を円のように丸めて、向かい合う値どうしを比べる、という発想のソート。離れた値を先に入れ替えるので、小さい値が一気に前へ動く。1 周では終わらないことがあり、入れ替えがなくなるまで周回する。",
  ],
  steps: [
    "左端と右端を比べ、逆順なら入れ替える。両方を 1 つ内側へ進める",
    "真ん中まで来たら、左半分と右半分で同じことをする",
    "全体で 1 回も入れ替えがなくなるまで、最初から繰り返す",
  ],
  traits: [
    "計算量: 1 周が O(n log n)。周回は、ふつう log n 回ほどで終わる",
    "安定性: 離れた値を入れ替えるので、同じ値の順番は保たれない",
    "特徴: 比べる相手が値によらず決まっているので、並列に比べやすい",
  ],
  input: () => [[6, 7, 8, 9, 2, 5, 3, 4]],
  main: circleSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
