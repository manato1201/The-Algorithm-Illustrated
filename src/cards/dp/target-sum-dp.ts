import { $, Bars, Cells, fill, range, subsets, sum, type Card, type int } from "../kit.ts";

function targetSum(a: int[], target: int): int {
  const total = sum(a);
  if (total + target < 0 || (total + target) % 2 === 1) return 0;
  const p = Math.floor((total + target) / 2), ways = fill(p + 1, 0);
  ways[0] = 1;
  $(`+ を付ける数の和は (${total} + ${target}) ÷ 2 = ${p} と決まる。`, Cells("数", a), Bars("その和になる選び方の数", ways, { d: 0 }));
  for (const x of a) {
    const $old = [...ways];
    for (let s = p; s >= x; s--) ways[s] += ways[s - x];
    $(`${x} を使う場合を足した。`, Bars("その和になる選び方の数", ways, { s: range(p + 1).filter((s) => ways[s] !== $old[s]) }));
  }
  $(`和が ${p} になる選び方は ${ways[p]} 通り。`, Bars("その和になる選び方の数", ways, { d: p }));
  return ways[p];
}

export const card: Card = {
  id: "target-sum-dp",
  name: "符号をつけて目標にする",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n × 合計)",
  summary: "それぞれの数に + か − を付けて、合計が目標になる付け方の数を求める。",
  about: [
    "符号の付け方は 2 のべき乗通りあるが、+ を付けた数の和を P とすると、P は (合計 + 目標) ÷ 2 に決まる。すると「和が P になる選び方の数」という、部分和の数え上げに変わる。式の変形で問題が小さくなる例。",
  ],
  steps: [
    "合計 S と目標 T から、P = (S + T) / 2 を求める",
    "割り切れない、または負なら 0 通り",
    "「和が P になる選び方」を、後ろから足し込んで数える",
  ],
  traits: [
    "計算量: 数の個数 × P",
    "気づき: 符号の問題は、2 つの組に分ける問題と同じ",
    "注意: 0 があると、+0 と −0 を別々に数える",
  ],
  legend: { s: "数が増えたマス", d: "答え" },
  input: () => [[2, 1, 3, 1, 2], 3],
  main: targetSum,
  check: (out: int, a: int[], target: int) => out === subsets(range(a.length)).filter((s) => a.reduce((t, x, i) => t + (s.includes(i) ? x : -x), 0) === target).length,
};
