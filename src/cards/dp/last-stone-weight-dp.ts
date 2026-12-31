import { $, Cells, fill, range, subsets, sum, type Card, type int } from "../kit.ts";

function lastStone(w: int[]): int {
  const total = sum(w), half = Math.floor(total / 2), can = fill(half + 1, false);
  can[0] = true;
  for (const x of w) {
    const $old = [...can];
    for (let s = half; s >= x; s--) can[s] = can[s] || can[s - x];
    $(`重さ ${x} の石を加えて、作れる和が ${can.filter((c) => c).length} 種類になった。`, Cells("半分までで作れる和", can.map((c, s) => (c ? s : "")), { d: range(half + 1).filter((s) => $old[s]), s: range(half + 1).filter((s) => can[s] && !$old[s]) }));
  }
  let h = half;
  while (!can[h]) h--;
  $(`半分(${half})以下で最も大きいのは ${h}。残る重さは ${total} − 2 × ${h} = ${total - 2 * h}。`, Cells("半分までで作れる和", can.map((c, s) => (c ? s : "")), { p: h }), { 残る重さ: total - 2 * h });
  return total - 2 * h;
}

export const card: Card = {
  id: "last-stone-weight-dp",
  name: "石のぶつけ合い",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n × 合計)",
  summary: "石を 2 つずつぶつけて差だけを残すとき、最後に残る重さの最小を求める。",
  about: [
    "ぶつける順番を考え始めると、組み合わせが多すぎる。よく見ると、どの順番でも結果は「石に + か − を付けた合計」になる。だから、重さができるだけ半分に近い 2 組に分ける問題と同じ。",
  ],
  steps: [
    "合計の半分までで、作れる重さの和をすべて印にする",
    "半分以下で最も大きい和 h を探す",
    "残る重さは 合計 − 2h",
  ],
  traits: [
    "計算量: 石の数 × 合計の半分",
    "気づき: 順番の問題が、分け方の問題に変わる",
    "速くする: 印をビットの並びで持つと、ずらして重ねるだけで済む",
  ],
  legend: { s: "新しく作れた和", d: "作れる和", p: "半分に最も近い和" },
  input: () => [[2, 7, 4, 1, 8, 1]],
  main: lastStone,
  check: (out: int, w: int[]) => out === Math.min(...subsets(range(w.length)).map((s) => Math.abs(w.reduce((t, x, i) => t + (s.includes(i) ? x : -x), 0)))),
};
