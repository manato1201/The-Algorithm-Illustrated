import { $, Bars, range, subsets, type Card, type int } from "../kit.ts";

function line(a: int[], from: int, to: int): int {
  let before = 0, best = 0;
  for (let i = from; i < to; i++) {
    const next = Math.max(best, before + a[i]);
    $(`${a[i]} を選ぶと ${before + a[i]}、選ばないと ${best}。大きい方の ${next}。`, Bars("輪に並んだ数", a, { c: i, p: [from - 1, to < a.length ? to : -1] }), { "1 つ前の最大": before, ここまでの最大: next });
    before = best;
    best = next;
  }
  return best;
}
function robCircle(a: int[]): int {
  const n = a.length;
  if (n === 1) return a[0];
  const x = line(a, 1, n), y = line(a, 0, n - 1);
  $(`最初を使わないと ${x}、最後を使わないと ${y}。答えは ${Math.max(x, y)}。`, Bars("輪に並んだ数", a), { 答え: Math.max(x, y) });
  return Math.max(x, y);
}

export const card: Card = {
  id: "max-sum-non-adjacent-circular",
  name: "円環の家泥棒",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n)",
  summary: "輪に並んだ数から、隣り合わないように選んで合計を最大にする。",
  about: [
    "一列なら「選ぶ・選ばない」の 2 択を順に決めればよいが、輪だと最初と最後も隣になる。「最初を使わない場合」と「最後を使わない場合」に分ければ、どちらも一列の問題に戻る。輪の問題を直す決まった手。",
  ],
  steps: [
    "最初を除いた列で、一列の問題を解く",
    "最後を除いた列でも解く",
    "大きい方が答え",
  ],
  traits: [
    "計算量: 一列を 2 回解くだけの O(n)",
    "考え方: 輪は「1 か所を切る」場合分けで、一列にできる",
    "注意: 1 個だけのときは、その数が答え",
  ],
  legend: { c: "いま見ている数", p: "使わない数", s: "そこまでの最大" },
  input: () => [[6, 1, 3, 7, 2, 5]],
  main: robCircle,
  check: (out: int, a: int[]) => out === Math.max(...subsets(range(a.length)).filter((s) => s.every((i) => !s.includes((i + 1) % a.length))).map((s) => s.reduce((t, i) => t + a[i], 0))),
};
