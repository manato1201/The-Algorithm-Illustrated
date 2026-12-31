import { $, Table, grid, range, subsets, type Card, type int } from "../kit.ts";

function knapsack2(items: int[][], maxW: int, maxV: int): int {
  const best = grid(maxW + 1, maxV + 1, 0);
  $("何も入れなければ、価値は 0。", Table("価値の最大(行: 重さ、列: 体積)", best, undefined, range(maxW + 1), range(maxV + 1)));
  for (const [w, v, gain] of items) {
    const $up: int[][] = [];
    for (let i = maxW; i >= w; i--) {
      for (let j = maxV; j >= v; j--) {
        if (best[i - w][j - v] + gain > best[i][j]) {
          best[i][j] = best[i - w][j - v] + gain;
          $up.push([i, j]);
        }
      }
    }
    $(`重さ ${w}・体積 ${v}・価値 ${gain} の品物を考えた。${$up.length} マスで価値が増えた。`, Table("価値の最大(行: 重さ、列: 体積)", best, { s: $up }, range(maxW + 1), range(maxV + 1)));
  }
  $(`答えは ${best[maxW][maxV]}。`, Table("価値の最大(行: 重さ、列: 体積)", best, { d: [[maxW, maxV]] }, range(maxW + 1), range(maxV + 1)));
  return best[maxW][maxV];
}

export const card: Card = {
  id: "multidimensional-knapsack",
  name: "2 次元の費用のナップサック",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n × 重さ × 体積)",
  summary: "重さと体積のように、制限が 2 つあるナップサック問題を解く。",
  about: [
    "荷物には重さだけでなくかさもある。制限が増えても「入れる・入れない」の 2 択は同じで、表の軸を 1 本増やせばよい。軸を後ろから見れば、品物の軸は省いて表 1 枚で済む。",
  ],
  steps: [
    "表[w][v] を、重さ w・体積 v までで得られる価値の最大とする",
    "品物ごとに、大きい w・v から順に「入れた場合」と比べる",
    "最後のマスが答え",
  ],
  traits: [
    "計算量: 品物の数 × 重さの上限 × 体積の上限",
    "後ろから見る理由: 前から見ると、同じ品物を 2 回入れてしまう",
    "限界: 制限の種類が増えるたびに、表が掛け算で大きくなる",
  ],
  legend: { s: "値が増えたマス", d: "答え" },
  input: () => [[[2, 1, 6], [1, 3, 7], [3, 2, 9], [2, 2, 8]], 5, 4],
  main: knapsack2,
  check: (out: int, items: int[][], maxW: int, maxV: int) => out === Math.max(...subsets(items).filter((s) => s.reduce((t, x) => t + x[0], 0) <= maxW && s.reduce((t, x) => t + x[1], 0) <= maxV).map((s) => s.reduce((t, x) => t + x[2], 0))),
};
