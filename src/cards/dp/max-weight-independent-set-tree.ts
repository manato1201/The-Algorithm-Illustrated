import { $, Tree, fill, range, subsets, type Card, type int } from "../kit.ts";

function partyTree(parent: int[], w: int[]): int {
  const n = parent.length, take = [...w], skip = fill(n, 0);
  // 親の番号は自分より小さいので、後ろから見れば子が先になる
  for (let v = n - 1; v >= 0; v--) {
    $(`点 ${v}: 選ぶと ${take[v]}、選ばないと ${skip[v]}。`, Tree("木(数字は重み)", parent, { c: v, d: range(n).filter((i) => i > v) }, { names: w, sub: range(n).map((i) => (i >= v ? `${take[i]} / ${skip[i]}` : "")) }));
    if (v > 0) {
      take[parent[v]] += skip[v];
      skip[parent[v]] += Math.max(take[v], skip[v]);
    }
  }
  const picked = fill(n, false);
  for (let v = 0; v < n; v++) picked[v] = take[v] > skip[v] && (v === 0 || !picked[parent[v]]);
  $(`答えは ${Math.max(take[0], skip[0])}。根から順に、良い方をたどった。`, Tree("木(数字は重み)", parent, { s: range(n).filter((v) => picked[v]) }, { names: w, sub: range(n).map((i) => `${take[i]} / ${skip[i]}`) }));
  return Math.max(take[0], skip[0]);
}

export const card: Card = {
  id: "max-weight-independent-set-tree",
  name: "木の最大独立集合",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(V)",
  summary: "隣り合う点を同時に選ばずに、木の点の重みの合計を最大にする。",
  about: [
    "「上司と部下を同時に招かないパーティー」の問題。ふつうのグラフでは難しいが、木なら「自分を選ぶ」「選ばない」の 2 つの値を子から親へ集めるだけで解ける。木の上の動的計画法の基本。",
  ],
  steps: [
    "葉から順に、選ぶ場合と選ばない場合の最大を求める",
    "選ぶなら、子はどれも選ばない",
    "選ばないなら、子は良い方を取る",
    "根の良い方が答え",
  ],
  traits: [
    "計算量: 点を 1 回ずつ見る O(V)",
    "復元: 根から順に、どちらを取ったかをたどる",
    "仲間: 木の最小頂点被覆、木の最大マッチングも同じ形",
  ],
  legend: { c: "いまの点", d: "求めた点", s: "選んだ点" },
  input: () => [[-1, 0, 0, 1, 1, 2, 2], [10, 5, 8, 6, 7, 3, 4]],
  main: partyTree,
  check: (out: int, parent: int[], w: int[]) => out === Math.max(...subsets(range(parent.length)).filter((s) => s.every((v) => !s.includes(parent[v]))).map((s) => s.reduce((t, v) => t + w[v], 0))),
};
