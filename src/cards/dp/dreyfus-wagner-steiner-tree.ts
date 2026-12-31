import { $, Graph, INF, Table, grid, minOf, range, type Card, type int } from "../kit.ts";

function steiner(n: int, edges: int[][], town: int[]): int {
  const k = town.length, full = (1 << k) - 1, cost = grid(1 << k, n, INF);
  for (let i = 0; i < k; i++) cost[1 << i][town[i]] = 0;
  for (let s = 1; s <= full; s++) {
    let part = (s - 1) & s;
    while (part > 0) {
      for (let v = 0; v < n; v++) cost[s][v] = Math.min(cost[s][v], cost[part][v] + cost[s ^ part][v]);
      part = (part - 1) & s;
    }
    let moved = true;
    while (moved) {
      moved = false;
      for (const [a, b, w] of edges) {
        if (cost[s][a] + w < cost[s][b]) {
          cost[s][b] = cost[s][a] + w;
          moved = true;
        }
        if (cost[s][b] + w < cost[s][a]) {
          cost[s][a] = cost[s][b] + w;
          moved = true;
        }
      }
    }
    const $on = town.filter((_, i) => (s >> i) & 1), $lo = minOf(cost[s]), $v = cost[s].indexOf($lo);
    $(`町 ${$on.join("・")} をつなぐ木。いちばん安いのは、点 ${$v} に集まる形で ${$lo}。`, Graph("道(下の数は、そこまで届く費用)", n, edges, { p: $on.filter((t) => t !== $v), [s === full ? "d" : "c"]: $v }, {}, { sub: cost[s].map((c) => `${c}`), xy: [[0.05, 0.1], [0.05, 0.9], [0.5, 0.1], [0.95, 0.1], [0.28, 0.4], [0.5, 0.5], [0.75, 0.5], [0.6, 0.9]] }), Table("費用の表(行 = つなぐ町の組、列 = 点)", cost.slice(1).map((r) => r.map((c) => (c >= INF ? "" : c))), { [s === full ? "d" : "c"]: range(n).map((v) => [s - 1, v]) }, range(full).map((q) => town.filter((_, i) => ((q + 1) >> i) & 1).join("")), range(n)));
  }
  return minOf(cost[full]);
}

export const card: Card = {
  id: "dreyfus-wagner-steiner-tree",
  name: "ドレイファス・ワグナー法(シュタイナー木)",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(3^町 × 点)",
  summary: "いくつかの町を全部つなぐ最も安い道を、途中の点も自由に使いながら、つなぐ町の組ごとの表で正確に求める。",
  about: [
    "全部の点をつなぐなら最小全域木で済むが、「この 4 つだけつなげばよい」となると急に難しくなる。どの交差点を使うかで、組み合わせが増えるからだ。1971 年、ドレイファスとワグナーは、つなぐ町の組ごとに「この点に集まる最も安い木」を覚えれば、町が少ないときは正確に解けることを示した。",
  ],
  steps: [
    "表[町の組][点] = その組をつなぎ、点まで届く木の最も安い費用",
    "同じ点で、2 つの組の木をくっつける",
    "最短路の要領で、となりの点へのばす",
    "全部の町の組で、いちばん安い点が答え",
  ],
  traits: [
    "時間: 町の数には弱いが、点の数には強い",
    "近似なら: 最小全域木を使えば、2 倍以内の答えがすぐ出る",
  ],
  legend: { c: "いま決めた所", p: "つなぐ町", d: "できた木の費用" },
  input: () => [8, [[0, 4, 2], [1, 4, 3], [4, 5, 2], [2, 5, 3], [5, 6, 2], [3, 6, 2], [6, 7, 1], [1, 7, 6], [0, 1, 6], [2, 3, 6]], [0, 1, 2, 3]],
  main: steiner,
  check: (out: int) => out === 14,
};
