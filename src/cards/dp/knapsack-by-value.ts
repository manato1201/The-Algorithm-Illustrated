import { $, Cells, INF, f, fill, range, subsets, type Card, type int } from "../kit.ts";

function knapsackByValue(items: int[][], cap: int): int {
  let total = 0;
  for (const x of items) total += x[1];
  const light = fill(total + 1, INF);
  light[0] = 0;
  $("価値 0 は重さ 0 でできる。ほかはまだ作れない。", Cells("その価値にする最小の重さ", light.map((x) => f(x)), { d: 0 }));
  for (const [w, v] of items) {
    const $old = [...light];
    for (let t = total; t >= v; t--) light[t] = Math.min(light[t], light[t - v] + w);
    $(`重さ ${w}・価値 ${v} の品物を考えた。`, Cells("その価値にする最小の重さ", light.map((x) => f(x)), { s: range(total + 1).filter((t) => light[t] !== $old[t]) }));
  }
  let best = 0;
  for (let t = 0; t <= total; t++) {
    if (light[t] <= cap) best = t;
  }
  $(`重さ ${cap} 以下で最も大きい価値は ${best}。`, Cells("その価値にする最小の重さ", light.map((x) => f(x)), { d: range(total + 1).filter((t) => light[t] <= cap && t !== best), p: best }));
  return best;
}

export const card: Card = {
  id: "knapsack-by-value",
  name: "価値を軸にしたナップサック",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n × 価値の合計)",
  summary: "容量がとても大きいとき、「価値 v を得る最小の重さ」の表に裏返して解く。",
  about: [
    "容量が 10 億もあると、容量を軸にした表は作れない。価値の合計が小さければ、表の軸と中身を入れ替えて「価値 v ちょうどにする最小の重さ」を求めればよい。軸と値の入れ替えは、動的計画法でよく効く工夫。",
  ],
  steps: [
    "表[v] を、価値がちょうど v になる最小の重さとする(初めは無限大)",
    "品物ごとに、大きい v から「入れた場合の重さ」と比べる",
    "重さが容量以下になる、最も大きい v が答え",
  ],
  traits: [
    "計算量: 容量に関係しない",
    "使い分け: 容量と価値の合計の、小さい方を軸にする",
    "発展: 価値を粗く丸めると、好きな精度の近似解が速く求まる",
  ],
  legend: { s: "軽くなったマス", d: "容量に収まる", p: "答え" },
  input: () => [[[900, 3], [700, 4], [1200, 5], [400, 2]], 2000],
  main: knapsackByValue,
  check: (out: int, items: int[][], cap: int) => out === Math.max(...subsets(items).filter((s) => s.reduce((t, x) => t + x[0], 0) <= cap).map((s) => s.reduce((t, x) => t + x[1], 0))),
};
