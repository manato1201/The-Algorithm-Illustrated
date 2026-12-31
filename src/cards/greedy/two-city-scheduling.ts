import { $, Table, range, sortBy, subsets, type Card, type int } from "../kit.ts";

function twoCities(cost: int[][]): int {
  const half = Math.floor(cost.length / 2);
  $("それぞれの人の、A 市と B 市への費用。", Table("費用", [cost.map((x) => x[0]), cost.map((x) => x[1]), cost.map((x) => x[1] - x[0])], undefined, ["A 市", "B 市", "差"]));
  sortBy(cost, (x) => x[1] - x[0]);
  $("差(B − A)の小さい順に並べた。", Table("費用", [cost.map((x) => x[0]), cost.map((x) => x[1]), cost.map((x) => x[1] - x[0])], { c: range(cost.length).map((i) => [2, i]) }, ["A 市", "B 市", "差"]));
  let total = 0;
  for (let i = 0; i < cost.length; i++) {
    total += i < half ? cost[i][1] : cost[i][0];
    $(i < half ? `前の半分なので B 市へ。費用は ${cost[i][1]}。` : `後ろの半分なので A 市へ。費用は ${cost[i][0]}。`, Table("費用", [cost.map((x) => x[0]), cost.map((x) => x[1]), cost.map((x) => x[1] - x[0])], { c: range(Math.min(i + 1, half)).map((k) => [1, k]), p: range(i + 1).filter((k) => k >= half).map((k) => [0, k]) }, ["A 市", "B 市", "差"]), { 合計: total });
  }
  return total;
}

export const card: Card = {
  id: "two-city-scheduling",
  name: "2 つの都市への振り分け",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "2n 人を半分ずつ 2 つの都市へ送るとき、費用の合計を最小にする。",
  about: [
    "まず全員を A 市へ送ると考える。そのうち半分を B 市へ変えるとき、変えると得になる人から選べばよい。見るべきなのは費用そのものではなく「差」だと気づくのが鍵。",
  ],
  steps: [
    "全員について「B の費用 − A の費用」を計算する",
    "差の小さい順に並べる",
    "前の半分を B 市、残りを A 市へ送る",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)",
    "考え方: 基準を 1 つ決めて、そこからの差だけを見る",
    "半分ずつという決まりがなければ: 1 人ずつ安い方を選ぶだけ",
  ],
  legend: { c: "B 市へ送る", p: "A 市へ送る" },
  input: () => [[[10, 20], [30, 200], [400, 50], [30, 20], [90, 60], [70, 80]]],
  main: twoCities,
  check: (out: int, cost: int[][]) => out === Math.min(...subsets(range(6)).filter((s) => s.length === 3).map((s) => cost.reduce((t, x, i) => t + (s.includes(i) ? x[1] : x[0]), 0))),
};
