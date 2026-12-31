import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function doubleSelectionSort(a: int[]): int[] {
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    let small = lo, large = lo;
    for (let i = lo; i <= hi; i++) {
      if (a[i] < a[small]) small = i;
      if (a[i] > a[large]) large = i;
      $(`${a[i]} まで見た。最小は ${a[small]}、最大は ${a[large]}。`, Bars("配列", a, { d: range(a.length).filter((k) => k < lo || k > hi), c: i, p: [small, large] }));
    }
    [a[lo], a[small]] = [a[small], a[lo]];
    // 最大が左端にあったなら、いまの入れ替えで small の場所へ動いている
    if (large === lo) large = small;
    [a[hi], a[large]] = [a[large], a[hi]];
    $(`最小の ${a[lo]} を左端へ、最大の ${a[hi]} を右端へ置いた。`, Bars("配列", a, { d: range(a.length).filter((k) => k < lo || k > hi), s: [lo, hi] }));
    lo++;
    hi--;
  }
  $("両側から決まって、すべて整列した。", Bars("配列", a, { d: range(a.length) }));
  return a;
}

export const card: Card = {
  id: "double-selection-sort",
  name: "両側選択ソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n²)",
  summary: "1 回見渡すたびに最小と最大を同時に見つけ、両端に置いていくソート。",
  about: [
    "選択ソートは 1 回の見渡しで 1 個しか決まらない。どうせ全部を見るなら最大も覚えておこう、という改良で、見渡す回数が半分になる。",
  ],
  steps: [
    "残りの範囲を見渡して、最小の場所と最大の場所を覚える",
    "最小を左端に入れ替える",
    "最大が左端にあったときは、入れ替えで動いた先に読みかえてから、右端に入れ替える",
    "範囲を両側から 1 つずつ縮める",
  ],
  traits: [
    "計算量: 見渡しは n/2 回だが、1 回に 2 つと比べるので O(n²) のまま",
    "落とし穴: 最大がちょうど左端にあると、最小との入れ替えで場所が動く",
    "安定性: 安定ではない",
  ],
  legend: { c: "見ている値", p: "いまの最小・最大", s: "両端に置いた", d: "決まった" },
  input: () => [[9, 3, 7, 1, 8, 2, 5]],
  main: doubleSelectionSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
