import { $, Bars, Table, fill, range, type Card, type int } from "../kit.ts";

function groupKnapsack(groups: int[][][], cap: int): int {
  const best = fill(cap + 1, 0);
  const $all = groups.flatMap((g, i) => g.map((x) => [i, ...x]));
  for (let g = 0; g < groups.length; g++) {
    const $old = [...best];
    for (let c = cap; c >= 0; c--) {
      for (const [w, v] of groups[g]) {
        if (w <= c) best[c] = Math.max(best[c], best[c - w] + v);
      }
    }
    $(`グループ ${g} から、選ばないか 1 つだけ選ぶ。`, Table("品物", [$all.map((x) => x[0]), $all.map((x) => x[1]), $all.map((x) => x[2])], { c: $all.flatMap((x, i) => (x[0] === g ? [[0, i], [1, i], [2, i]] : [])) }, ["グループ", "重さ", "価値"]), Bars("容量ごとの価値の最大", best, { s: range(cap + 1).filter((c) => best[c] !== $old[c]) }));
    $(`容量 ${cap} までの最大は ${best[cap]}。`, Bars("容量ごとの価値の最大", best, { p: cap }), { ここまでの最大: best[cap] });
  }
  $(`答えは ${best[cap]}。`, Bars("容量ごとの価値の最大", best, { d: cap }));
  return best[cap];
}

export const card: Card = {
  id: "group-knapsack",
  name: "グループナップサック",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(品物の数 × 容量)",
  summary: "「各グループから 1 つまで」という決まりつきのナップサック問題を解く。",
  about: [
    "旅行の宿は 1 泊に 1 つ、装備は部位ごとに 1 つ。同じ仲間の品を 2 つ選ばせないために、容量のループの内側でグループの品を比べる。ループの順番を入れ替えるだけで、決まりの意味が変わる。",
  ],
  steps: [
    "グループを 1 つずつ見る",
    "容量を大きい方から順に選ぶ",
    "その容量で「何も選ばない」「グループの品のどれか 1 つ」を比べる",
  ],
  traits: [
    "計算量: 品物の総数 × 容量",
    "順番の意味: 品物のループを外側にすると、同じグループから 2 つ選べてしまう",
    "応用: 品ごとに「強化の段階」を 1 つ選ぶ、といった設定",
  ],
  legend: { s: "値が増えたマス", c: "考えているグループ", d: "答え" },
  input: () => [[[[2, 5], [3, 8]], [[1, 3], [4, 9]], [[2, 4], [3, 7]]], 7],
  main: groupKnapsack,
  check: (out: int, groups: int[][][], cap: int) => out === (() => { const g = (i: number, c: number): number => (i === groups.length ? 0 : Math.max(g(i + 1, c), ...groups[i].filter((x) => x[0] <= c).map((x) => x[1] + g(i + 1, c - x[0])))); return g(0, cap); })(),
};
