import { $, INF, Table, Tree, grid, range, subsets, type Card, type int } from "../kit.ts";

function treeKnapsack(parent: int[], w: int[], k: int): int {
  const n = parent.length, best = grid(n, k + 1, -INF);
  for (let v = 0; v < n; v++) best[v][1] = w[v];
  for (let v = n - 1; v > 0; v--) {
    const p = parent[v];
    // 子 v に j 個配るとき、親の側には i 個残す
    for (let total = k; total >= 2; total--) {
      for (let j = 1; j < total; j++) {
        best[p][total] = Math.max(best[p][total], best[p][total - j] + best[v][j]);
      }
    }
    $(`点 ${v} の表を、親の点 ${p} に合わせた。`, Tree("木(数字は価値)", parent, { c: v, s: p, d: range(n).filter((i) => i > v) }, { names: w }), Table("その点を含めて j 個選ぶときの最大", best.map((r) => r.slice(1).map((x) => (x < 0 ? null : x))), { c: range(k).map((j) => [v, j]), s: range(k).map((j) => [p, j]) }, range(n).map((i) => `点${i}`), range(k).map((j) => `${j + 1}個`)));
  }
  $(`根を含めて ${k} 個選ぶときの最大は ${best[0][k]}。`, Table("その点を含めて j 個選ぶときの最大", best.map((r) => r.slice(1).map((x) => (x < 0 ? null : x))), { d: [[0, k - 1]] }, range(n).map((i) => `点${i}`), range(k).map((j) => `${j + 1}個`)));
  return best[0][k];
}

export const card: Card = {
  id: "tree-knapsack",
  name: "木の上のナップサック",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(V × 容量²)",
  summary: "親を選ばないと子を選べない、という決まりつきで k 個を選び、合計を最大にする。",
  about: [
    "「前の授業を取らないと次の授業を取れない」ような依存つきの選択。子の部分木ごとに「j 個選んだときの最大」の表を作り、親に集めるときに、それぞれへ何個ずつ配るかをナップサックとして合わせる。",
  ],
  steps: [
    "点 v の表は「v を含めて j 個選んだときの最大」",
    "子の表を 1 つずつ合わせる(何個配るかを全部比べる)",
    "根の k 個の値が答え",
  ],
  traits: [
    "計算量: 部分木の大きさまでに抑えると、全体で O(V × k)",
    "合わせ方: 後ろの個数から埋めると、同じ子を 2 回使わない",
    "応用: スキルツリー、依存つきの買い物",
  ],
  legend: { c: "いまの点", d: "表ができた点", s: "更新" },
  input: () => [[-1, 0, 0, 1, 1, 2], [3, 2, 1, 6, 4, 9], 3],
  main: treeKnapsack,
  check: (out: int, parent: int[], w: int[], k: int) => out === Math.max(...subsets(range(parent.length)).filter((s) => s.length === k && s.every((v) => v === 0 || s.includes(parent[v]))).map((s) => s.reduce((t, v) => t + w[v], 0))),
};
